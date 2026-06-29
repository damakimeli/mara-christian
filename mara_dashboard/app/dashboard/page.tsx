'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/app-shell'
import { DirectorDashboard } from '@/components/dashboards/director-dashboard'
import { AdminDashboard } from '@/components/dashboards/admin-dashboard'
import { TeacherDashboard } from '@/components/dashboards/teacher-dashboard'
import { useApp } from '@/lib/context'

export default function DashboardPage() {
  const router = useRouter()
  const { isLoaded, accessToken, role, schoolId, user } = useApp()

  useEffect(() => {
    if (!isLoaded) return
    if (!accessToken) {
      router.replace('/login')
      return
    }
    if (!role) {
      router.replace('/login')
      return
    }
    if (role !== 'director' && !schoolId && user?.school == null) {
      router.replace('/select-school')
    }
  }, [isLoaded, accessToken, role, schoolId, user, router])

  if (!isLoaded || !accessToken || !role) {
    return null
  }

  if (role !== 'director' && !schoolId && user?.school == null) {
    return null
  }

  return (
    <AppShell>
      {role === 'director' && <DirectorDashboard />}
      {role === 'admin' && <AdminDashboard />}
      {role === 'teacher' && <TeacherDashboard />}
      {role === 'accountant' && <DirectorDashboard />}
      {role === 'staff' && <AdminDashboard />}
    </AppShell>
  )
}
