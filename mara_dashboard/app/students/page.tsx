'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/app-shell'
import { useApp } from '@/lib/context'
import { effectiveSchoolId } from '@/lib/school-scope'

const StudentsManagement = dynamic(
  () =>
    import('@/components/sections/students-management').then((mod) => ({
      default: mod.StudentsManagement,
    })),
  { ssr: false }
)

export default function StudentsPage() {
  const router = useRouter()
  const app = useApp()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!app.isLoaded) return
    if (!app.accessToken) router.replace('/login')
  }, [app.isLoaded, app.accessToken, router])

  if (!isMounted || !app.isLoaded || !app.accessToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  const sid = effectiveSchoolId(app.schoolId, app.user)

  if (!sid) {
    return (
      <AppShell>
        <div className="mx-auto max-w-lg text-center text-muted-foreground">
          <p className="mb-4">Choose a school using the header selector, or open the school picker.</p>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <StudentsManagement schoolId={sid} />
      </div>
    </AppShell>
  )
}
