'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useApp } from '@/lib/context'
import { visibleNavItems, rolePortalLabel } from '@/lib/nav'
import { Button } from '@/components/ui/button'
import { Briefcase, BookOpen, LogOut, Settings } from 'lucide-react'
import { toast } from 'sonner'

type SidebarNavProps = {
  onNavigate?: () => void
  className?: string
}

export function SidebarNav({ onNavigate, className }: SidebarNavProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { role, user, logout } = useApp()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const items = visibleNavItems(role, user?.nav_slugs ?? null)

  const go = (href: string) => {
    onNavigate?.()
    router.push(href)
  }

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Signed out')
      router.push('/login')
    } catch {
      toast.error('Sign out failed')
    }
  }

  const handleSwitchSchool = () => {
    onNavigate?.()
    router.push('/select-school')
  }

  const getRoleIcon = () => {
    switch (role) {
      case 'director':
        return <Briefcase className="h-4 w-4" />
      case 'admin':
        return <Settings className="h-4 w-4" />
      case 'teacher':
        return <BookOpen className="h-4 w-4" />
      default:
        return null
    }
  }

  return (
    <div className={`flex h-full w-64 flex-col bg-sidebar ${className ?? ''}`}>
      <div className="border-b border-sidebar-border p-6">
        <h1 className="text-xl font-bold text-primary">Mara Christian System</h1>
        {/* <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          {getRoleIcon()}
          <span>{rolePortalLabel(role)}</span>
        </p> */}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto p-4">
        <div className="space-y-2">
          <p className="px-2 text-xs font-semibold uppercase text-muted-foreground">Main</p>
          {items.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Button
                key={item.slug}
                type="button"
                onClick={() => go(item.href)}
                variant={active ? 'default' : 'ghost'}
                className={`w-full justify-start gap-2 ${
                  active ? 'bg-primary text-primary-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            )
          })}
        </div>

        {/* <div className="space-y-2">
          <p className="px-2 text-xs font-semibold uppercase text-muted-foreground">Session</p>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={handleSwitchSchool}
          >
            <Settings className="h-4 w-4" />
            Switch school
          </Button>
        </div> */}
      </nav>

      <div className="space-y-2 border-t border-sidebar-border p-4">
        <div className="flex items-center gap-2 px-2 py-2 rounded bg-muted/40 text-xs text-muted-foreground">
          {getRoleIcon()}
          <span className="font-semibold">{user?.full_name || user?.name || user?.username || 'User'}</span>
          <span className="ml-2">({rolePortalLabel(role)})</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
        <p className="text-center text-xs text-muted-foreground">© 2026 Mara Christian Academy</p>
      </div>
    </div>
  )
}

export function Sidebar() {
  return <SidebarNav />
}
