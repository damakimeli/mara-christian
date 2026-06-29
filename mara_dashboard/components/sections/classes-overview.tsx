'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'
import { BookOpen, Loader2 } from 'lucide-react'

interface ClassesOverviewProps {
  schoolId: string
}

type Cls = {
  id: number
  name: string
  grade_level: string
  class_teacher: number | null
}

type TeacherMap = Record<number, string>

export function ClassesOverview({ schoolId }: ClassesOverviewProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [classes, setClasses] = useState<Cls[]>([])
  const [teachers, setTeachers] = useState<TeacherMap>({})

  useEffect(() => {
    let c = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch(`/classes/?school=${encodeURIComponent(schoolId)}&page_size=200`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed')
        const raw = (json.data ?? []) as Record<string, unknown>[]
        if (!c)
          setClasses(
            raw.map((r) => ({
              id: r.id as number,
              name: String(r.name ?? ''),
              grade_level: String(r.grade_level ?? ''),
              class_teacher: (r.class_teacher as number) ?? null,
            }))
          )
      } catch (e) {
        if (!c) setError(e instanceof Error ? e.message : 'Error')
      } finally {
        if (!c) setLoading(false)
      }
    }
    load()
    return () => {
      c = true
    }
  }, [schoolId])

  // Fetch teachers and build a map of id -> name
  useEffect(() => {
    let c = false
    async function loadTeachers() {
      try {
        const res = await apiFetch(`/teachers/?school=${encodeURIComponent(schoolId)}&page_size=200`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed')
        const raw = (json.data ?? []) as Record<string, any>[]
        if (!c) {
          const map: TeacherMap = {}
          for (const t of raw) {
            map[t.id] = `${t.first_name || ''} ${t.last_name || ''}`.trim() || t.username || `ID ${t.id}`
          }
          setTeachers(map)
        }
      } catch {}
    }
    loadTeachers()
    return () => { c = true }
  }, [schoolId])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading classes…
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-destructive">{error}</Card>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classes</CardTitle>
        <CardDescription>Classes for your school. Directors and admins can edit them on the Classes page.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No classes for this school yet.</p>
          ) : (
            classes.map((cl) => (
              <Card key={cl.id} className="border">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link href={`/classroom/${cl.id}`}>
                        <h4 className="font-semibold text-lg hover:text-primary">{cl.name}</h4>
                      </Link>
                      <p className="text-sm text-muted-foreground">Grade: {cl.grade_level || '—'}</p>
                      {cl.class_teacher !== null && teachers[cl.class_teacher] && (
                        <p className="text-sm text-muted-foreground">Teacher: {teachers[cl.class_teacher]}</p>
                      )}
                      <p className="text-xs font-mono text-muted-foreground mt-2">ID: {cl.id}</p>
                    </div>
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
