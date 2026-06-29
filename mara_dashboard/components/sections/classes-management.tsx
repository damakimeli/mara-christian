'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit2, Loader2, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { PaginationControls } from '@/components/ui/pagination-controls'
import { useApp } from '@/lib/context'
import { canManageTeachers } from '@/lib/permissions'

type ClassRow = {
  id: number
  name: string
  grade_level: string
  class_teacher: number | null
  class_teacher_name?: string | null
}

type TeacherOpt = { id: number; label: string }

interface ClassesManagementProps {
  schoolId: string
}

async function loadAllClasses(school: string): Promise<ClassRow[]> {
  const out: ClassRow[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(
      `/classes/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    )
    const json = await res.json()
    if (!json.success) throw new Error(json.error?.message || 'Failed to load classes')
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        name: String(r.name ?? ''),
        grade_level: String(r.grade_level ?? ''),
        class_teacher: r.class_teacher != null ? Number(r.class_teacher) : null,
        class_teacher_name: r.class_teacher_name != null ? String(r.class_teacher_name) : null,
      })
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined
    if (!pag?.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

async function loadTeacherOptions(school: string): Promise<TeacherOpt[]> {
  const out: TeacherOpt[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(
      `/teachers/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    )
    const json = await res.json()
    if (!json.success) break
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      const fn = String(r.first_name ?? '')
      const ln = String(r.last_name ?? '')
      const label = `${fn} ${ln}`.trim() || String(r.username ?? r.employee_id ?? '')
      out.push({ id: r.id as number, label })
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined
    if (!pag?.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

export function ClassesManagement({ schoolId }: ClassesManagementProps) {
  const { role } = useApp()
  const canEdit = canManageTeachers(role)
  const [rows, setRows] = useState<ClassRow[]>([])
  const [teachers, setTeachers] = useState<TeacherOpt[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(8)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ClassRow | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<ClassRow | null>(null)

  const [form, setForm] = useState({
    name: '',
    grade_level: '',
    class_teacher: '' as string,
  })

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const [cls, tch] = await Promise.all([loadAllClasses(schoolId), loadTeacherOptions(schoolId)])
      setRows(cls)
      setTeachers(tch)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [schoolId])

  useEffect(() => {
    reload()
  }, [reload])

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return rows.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.grade_level.toLowerCase().includes(q) ||
        (c.class_teacher_name && c.class_teacher_name.toLowerCase().includes(q))
    )
  }, [rows, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', grade_level: '', class_teacher: '' })
    setDialogOpen(true)
  }

  const openEdit = (c: ClassRow) => {
    setEditing(c)
    setForm({
      name: c.name,
      grade_level: c.grade_level,
      class_teacher: c.class_teacher != null ? String(c.class_teacher) : '',
    })
    setDialogOpen(true)
  }

  const save = async () => {
    if (!form.name.trim() || !form.grade_level.trim()) {
      toast.error('Class name and grade are required')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        school: Number(schoolId),
        name: form.name.trim(),
        grade_level: form.grade_level.trim(),
        class_teacher: form.class_teacher ? Number(form.class_teacher) : null,
      }
      if (editing) {
        const res = await apiFetch(`/classes/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok || !json.success) throw new Error(json.error?.message || 'Update failed')
        toast.success('Class updated')
      } else {
        const res = await apiFetch('/classes/', {
          method: 'POST',
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok || !json.success) throw new Error(json.error?.message || 'Create failed')
        toast.success('Class saved')
      }
      setDialogOpen(false)
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      const res = await apiFetch(`/classes/${deleteTarget.id}/`, { method: 'DELETE' })
      if (!res.ok && res.status !== 204) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error?.message || res.statusText)
      }
      toast.success('Class removed')
      setDeleteTarget(null)
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  if (loading && rows.length === 0) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading classes…
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">Classes</h2>
        {canEdit && (
          <Button type="button" onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add class
          </Button>
        )}
      </div>


      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <Input
          placeholder="Search by class name, grade, or class teacher…"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(1)
          }}
          className="max-w-md"
        />
        <div className="flex items-center gap-2 mb-2">
          <label htmlFor="per-page" className="text-sm text-muted-foreground">Per page:</label>
          <select
            id="per-page"
            className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={itemsPerPage}
            onChange={e => {
              setItemsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
          >
            {[8, 16, 32, 64].map(n => (
              <option key={n} value={n} className="bg-card text-foreground">{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto w-full mt-4">
        {pageSlice.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">No classes found.</p>
          </Card>
        ) : (
          <table className="min-w-full w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Grade</th>
                <th className="text-left p-2">Class Teacher</th>
                {canEdit && <th className="w-24 p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageSlice.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="p-2 font-medium text-foreground">{c.name}</td>
                  <td className="p-2 text-muted-foreground">{c.grade_level || '—'}</td>
                  <td className="p-2 text-muted-foreground">{c.class_teacher_name ?? '—'}</td>
                  {canEdit && (
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openEdit(c)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(c)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="mt-2">
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white dark:bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit class' : 'Add class'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="cn">Class name</Label>
              <Input
                id="cn"
                placeholder="e.g. Form 1A"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gl">Grade level</Label>
              <Input
                id="gl"
                placeholder="e.g. Grade 7"
                value={form.grade_level}
                onChange={(e) => setForm((f) => ({ ...f, grade_level: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ct">Class teacher</Label>
              <select
                id="ct"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.class_teacher}
                onChange={(e) => setForm((f) => ({ ...f, class_teacher: e.target.value }))}
              >
                <option value="">None</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={saving} onClick={save}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-white dark:bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete class?</AlertDialogTitle>
            <AlertDialogDescription>
              Students assigned to this class may need to be reassigned before deletion is allowed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
