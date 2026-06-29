'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { Menu, Search, X, ArrowRight } from 'lucide-react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { API_BASE } from '@/lib/config'
import { getAccessToken } from '@/lib/api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type SchoolRow = { id: number; name: string; code: string }

type HeaderProps = {
  onOpenMobileNav?: () => void
}

type SearchResult = {
  label: string
  description?: string
  icon: string
  href: string
  group: string
}

function buildSearchIndex(role: string): SearchResult[] {
  const routes: SearchResult[] = [
    { label: 'Dashboard', description: 'Overview and summary', icon: '⊞', href: '/dashboard', group: 'Pages' },
    { label: 'Students', description: 'All student records', icon: '◎', href: '/students', group: 'Pages' },
    { label: 'Teachers', description: 'Staff and teachers', icon: '◎', href: '/teachers', group: 'Pages' },
    { label: 'Classes', description: 'Class management', icon: '⊟', href: '/classroom', group: 'Pages' },
    { label: 'Fees', description: 'Fee collection and reports', icon: '₂', href: '/fees-balances', group: 'Pages' },
    { label: 'Reports', description: 'Analytics and reports', icon: '⊞', href: '/annual-summary', group: 'Pages' },
    { label: 'Add Student', description: 'Register a new student', icon: '+', href: '/students', group: 'Actions' },
    { label: 'Add Teacher', description: 'Register a new teacher', icon: '+', href: '/teachers', group: 'Actions' },
    { label: 'Fee Collection', description: 'Record a fee payment', icon: '+', href: '/fees-balances', group: 'Actions' },
  ]
  return routes
}

function GlobalSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const appContext = useApp()
  const role = appContext?.role ?? ''
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const allResults = buildSearchIndex(role)

  const filtered = query.trim().length === 0
    ? allResults
    : allResults.filter(r =>
        r.label.toLowerCase().includes(query.toLowerCase()) ||
        r.description?.toLowerCase().includes(query.toLowerCase())
      )

  const grouped = filtered.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.group]) acc[r.group] = []
    acc[r.group].push(r)
    return acc
  }, {})

  const flat = filtered

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  const navigate = useCallback((href: string) => {
    onClose()
    router.push(href)
  }, [onClose, router])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx(i => Math.min(i + 1, flat.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx(i => Math.max(i - 1, 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (flat[activeIdx]) navigate(flat[activeIdx].href)
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, flat, activeIdx, navigate, onClose])

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-active="true"]`) as HTMLElement | null
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  if (!open) return null

  let flatIdx = 0

  // Render modal in a portal to ensure it overlays everything
  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '10vh',
      }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          background: 'var(--color-background-primary', // fallback below
          backgroundColor: 'var(--color-background-primary, #fff)',
          borderRadius: 'var(--border-radius-lg', // fallback below
          border: '0.5px solid var(--color-border-secondary, #e5e7eb)',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          color: 'var(--color-text-primary, #222)',
        }}
      >
        {/* Search input row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '0.5px solid var(--color-border-tertiary, #e5e7eb)', background: 'var(--color-background-secondary, #f9fafb)' }}>
          <Search style={{ width: 16, height: 16, color: 'var(--color-text-secondary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, students, actions..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 15,
              color: 'var(--color-text-primary)',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--color-text-secondary)', display: 'flex' }}
            >
              <X style={{ width: 14, height: 14 }} />
            </button>
          )}
          <kbd style={{ fontSize: 11, padding: '2px 6px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 4, color: 'var(--color-text-secondary)', flexShrink: 0 }}>
            esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 380, overflowY: 'auto', padding: '8px 0', background: 'var(--color-background-primary, #fff)' }}>
          {flat.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: 14 }}>
              No results for "{query}"
            </div>
          ) : (
            Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                <div style={{ padding: '6px 16px 4px', fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  {group}
                </div>
                {items.map(item => {
                  const idx = flatIdx++
                  const isActive = idx === activeIdx
                  return (
                    <div
                      key={item.href}
                      data-active={isActive}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => navigate(item.href)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '9px 16px',
                        cursor: 'pointer',
                        background: isActive ? 'var(--color-background-secondary)' : 'transparent',
                        transition: 'background 0.1s',
                      }}
                    >
                      <span style={{ width: 28, height: 28, borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0, color: 'var(--color-text-secondary)' }}>
                        {item.icon}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--color-text-primary)' }}>{item.label}</span>
                        {item.description && (
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 1 }}>{item.description}</span>
                        )}
                      </span>
                      {isActive && <ArrowRight style={{ width: 14, height: 14, color: 'var(--color-text-secondary)', flexShrink: 0 }} />}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer hint */}
        <div style={{ padding: '8px 16px', borderTop: '0.5px solid var(--color-border-tertiary, #e5e7eb)', display: 'flex', gap: 16, alignItems: 'center', background: 'var(--color-background-secondary, #f9fafb)' }}>
          {[['↑↓', 'navigate'], ['↵', 'open'], ['esc', 'close']].map(([key, label]) => (
            <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-secondary)' }}>
              <kbd style={{ padding: '1px 5px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 4, fontSize: 11 }}>{key}</kbd>
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>,
    typeof window !== 'undefined' ? document.body : null
  )
}

export function Header({ onOpenMobileNav }: HeaderProps) {
  const router = useRouter()
  const appContext = useApp()
  const [mounted, setMounted] = useState(false)
  const [schools, setSchools] = useState<SchoolRow[]>([])
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const headers: HeadersInit = {}
        const t = getAccessToken()
        if (t) headers.Authorization = `Bearer ${t}`
        const res = await fetch(`${API_BASE}/schools/`, { headers })
        const json = await res.json()
        if (!json.success) return
        if (!cancelled) setSchools((json.data as SchoolRow[]) ?? [])
      } catch { /* ignore */ }
    }
    if (mounted) load()
    return () => { cancelled = true }
  }, [mounted])

  // Keyboard shortcut: Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  if (!mounted || !appContext) return null

  const { role, user, schoolId, setSchoolId } = appContext

  const selectValue =
    schoolId ??
    (user?.school != null ? String(user.school) : role === 'director' ? 'all' : '')

  const onSchoolChange = (v: string) => {
    if (v === 'all') { setSchoolId(null, null); return }
    const s = schools.find(x => String(x.id) === v)
    setSchoolId(v, s?.name ?? null)
  }

  return (
    <>
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {onOpenMobileNav && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
              aria-label="Open navigation"
              onClick={onOpenMobileNav}
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}

          {/* Search trigger button */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              border: '1px solid var(--color-border-secondary, #e5e7eb)',
              borderRadius: 'var(--border-radius-md)',
              background: 'var(--color-background-secondary)',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              fontSize: 13,
              minWidth: 260,
              maxWidth: 400,
              width: '100%',
              outline: 'none',
            }}
          >
            <Search style={{ width: 14, height: 14, flexShrink: 0 }} />
            <span style={{ flex: 1, textAlign: 'left' }}>Search...</span>
            <kbd style={{ fontSize: 11, padding: '1px 5px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 4, flexShrink: 0 }}>
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          {(role === 'director' || schools.length > 0) && (
            <div className="flex min-w-[10rem] flex-1 flex-col gap-1 sm:min-w-[12rem] sm:flex-initial">
              <Select value={selectValue || undefined} onValueChange={onSchoolChange}>
                <SelectTrigger className="w-full bg-background">
                  <SelectValue placeholder="Choose school" />
                </SelectTrigger>
                <SelectContent>
                  {role === 'director' && (
                    <SelectItem value="all">All schools (consolidated)</SelectItem>
                  )}
                  {schools.map(s => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <ThemeToggle />
        </div>
      </header>
    </>
  )
}