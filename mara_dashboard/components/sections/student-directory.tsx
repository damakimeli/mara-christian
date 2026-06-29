'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { apiFetch } from '@/lib/api'
import { Eye, Loader2 } from 'lucide-react'

interface StudentDirectoryProps {
  schoolId: string
  onStudentClick: (studentId: string) => void
}

type Row = {
  id: number
  admission_number: string
  first_name: string
  last_name: string
  class_name?: string
  grade_level?: string
  is_boarder: boolean
  is_sponsored: boolean
}

export function StudentDirectory({ schoolId, onStudentClick }: StudentDirectoryProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const perPage = 8

  useEffect(() => {
    let c = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch(`/students/?school=${encodeURIComponent(schoolId)}&page_size=200`)
        const json = await res.json()
        if (!json.success) throw new Error(json.error?.message || 'Failed')
        const raw = (json.data ?? []) as Record<string, unknown>[]
        if (!c)
          setRows(
            raw.map((r) => ({
              id: r.id as number,
              admission_number: String(r.admission_number ?? ''),
              first_name: String(r.first_name ?? ''),
              last_name: String(r.last_name ?? ''),
              class_name: r.class_name != null ? String(r.class_name) : undefined,
              grade_level: r.grade_level != null ? String(r.grade_level) : undefined,
              is_boarder: Boolean(r.is_boarder),
              is_sponsored: Boolean(r.is_sponsored),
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

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return rows.filter(
      (s) =>
        !q ||
        `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) ||
        s.admission_number.toLowerCase().includes(q)
    )
  }, [rows, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const slice = filtered.slice((page - 1) * perPage, page * perPage)

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading students…
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-destructive">{error}</Card>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Directory</CardTitle>
        <CardDescription>Browse students for your school. Directors and admins can manage records from the Students page.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          placeholder="Search…"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setPage(1)
          }}
        />
        <div className="rounded-md border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Admission</th>
                <th className="text-left p-2">Class</th>
                <th className="w-20 p-2" />
              </tr>
            </thead>
            <tbody>
              {slice.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="p-2">
                    {s.first_name} {s.last_name}
                  </td>
                  <td className="p-2 font-mono text-xs">{s.admission_number}</td>
                  <td className="p-2 text-muted-foreground">
                    {s.class_name ?? '—'} {s.grade_level ? `(${s.grade_level})` : ''}
                  </td>
                  <td className="p-2">
                    <Button variant="ghost" size="sm" onClick={() => onStudentClick(String(s.id))}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationControls currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </CardContent>
    </Card>
  )
}
