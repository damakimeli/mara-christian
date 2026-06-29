'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { clearAuthStorage, getAccessToken, getRefreshToken } from '@/lib/api'
import { API_BASE } from '@/lib/config'

export type AuthUser = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: string
  school: number | null
  nav_slugs?: string[] | null
  is_active: boolean
  is_staff: boolean
  date_joined: string
}

interface AppContextType {
  isLoaded: boolean
  accessToken: string | null
  user: AuthUser | null
  role: string | null
  schoolId: string | null
  schoolName: string | null
  setSchoolId: (id: string | null, name?: string | null) => void
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [schoolId, setSchoolIdState] = useState<string | null>(null)
  const [schoolName, setSchoolName] = useState<string | null>(null)

  const refreshUser = useCallback(async () => {
    const token = getAccessToken()
    if (!token) return
    const res = await fetch(`${API_BASE}/auth/me/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const json = await res.json()
    if (res.ok && json.success && json.data) {
      const u = json.data as AuthUser
      sessionStorage.setItem('user', JSON.stringify(u))
      setUser(u)
      setRole(u.role)
    }
  }, [])

  useEffect(() => {
    const a = sessionStorage.getItem('access')
    const u = sessionStorage.getItem('user')
    const r = sessionStorage.getItem('role')
    const sid = sessionStorage.getItem('schoolId')
    const sn = sessionStorage.getItem('schoolName')
    setAccessToken(a)
    if (u) {
      try {
        const parsed = JSON.parse(u) as AuthUser
        setUser(parsed)
        setRole(parsed.role ?? r)
      } catch {
        setUser(null)
        setRole(r)
      }
    } else {
      setRole(r)
    }
    setSchoolIdState(sid)
    setSchoolName(sn)
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded || !accessToken) return
    let cancelled = false
    refreshUser().finally(() => {
      if (!cancelled) {
        /* noop */
      }
    })
    return () => {
      cancelled = true
    }
  }, [isLoaded, accessToken, refreshUser])

  const setSchoolId = useCallback((id: string | null, name?: string | null) => {
    setSchoolIdState(id)
    if (id) sessionStorage.setItem('schoolId', id)
    else sessionStorage.removeItem('schoolId')
    if (name !== undefined) {
      setSchoolName(name)
      if (name) sessionStorage.setItem('schoolName', name)
      else sessionStorage.removeItem('schoolName')
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const json = await res.json()
    if (!res.ok || !json.success) {
      throw new Error(json.error?.message || 'Login failed')
    }
    const { access, refresh, user: u } = json.data
    sessionStorage.setItem('access', access)
    sessionStorage.setItem('refresh', refresh)
    sessionStorage.setItem('user', JSON.stringify(u))
    sessionStorage.setItem('role', u.role)
    setAccessToken(access)
    setUser(u as AuthUser)
    setRole(u.role)
    if (u.school != null && u.school !== undefined) {
      const sid = String(u.school)
      sessionStorage.setItem('schoolId', sid)
      setSchoolIdState(sid)
    } else {
      sessionStorage.removeItem('schoolId')
      setSchoolIdState(null)
      sessionStorage.removeItem('schoolName')
      setSchoolName(null)
    }
  }, [])

  const logout = useCallback(async () => {
    const refresh = getRefreshToken()
    try {
      await fetch(`${API_BASE}/auth/logout/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(refresh ? { refresh } : {}),
      })
    } catch {
      /* still clear client session */
    }
    clearAuthStorage()
    setAccessToken(null)
    setUser(null)
    setRole(null)
    setSchoolIdState(null)
    setSchoolName(null)
  }, [])

  return (
    <AppContext.Provider
      value={{
        isLoaded,
        accessToken,
        user,
        role,
        schoolId,
        schoolName,
        setSchoolId,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
