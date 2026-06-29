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
import { canManageStudents } from '@/lib/permissions'

type StudentRow = {
  id: number
  admission_number: string
  first_name: string
  last_name: string
  school_class: number
  class_name?: string
  grade_level?: string
  date_of_birth?: string | null
  is_boarder: boolean
  is_sponsored: boolean
  is_active: boolean
}

type ClassRow = { id: number; name: string; grade_level: string }

interface StudentsManagementProps {
  schoolId: string
}

async function loadPagedStudents(school: string): Promise<StudentRow[]> {
  const out: StudentRow[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(
      `/students/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    )
    const json = await res.json()
    if (!json.success) throw new Error(json.error?.message || 'Failed to load students')
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        admission_number: String(r.admission_number ?? ''),
        first_name: String(r.first_name ?? ''),
        last_name: String(r.last_name ?? ''),
        school_class: Number(r.school_class),
        class_name: r.class_name != null ? String(r.class_name) : undefined,
        grade_level: r.grade_level != null ? String(r.grade_level) : undefined,
        date_of_birth: r.date_of_birth != null ? String(r.date_of_birth) : null,
        is_boarder: Boolean(r.is_boarder),
        is_sponsored: Boolean(r.is_sponsored),
        is_active: r.is_active !== false,
      })
    }
    const pag = json.meta?.pagination as { page?: number; total_pages?: number } | undefined
    if (!pag || !pag.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

export function StudentsManagement({ schoolId }: StudentsManagementProps) {
  const { role } = useApp()
  const canEdit = canManageStudents(role)
  const [students, setStudents] = useState<StudentRow[]>([])
  const [classes, setClasses] = useState<ClassRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<StudentRow | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<StudentRow | null>(null)

  // Form for create/edit with localStorage persistence
  const [form, setForm] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('studentForm');
      if (saved) return JSON.parse(saved);
    }
    return {
      admission_number: '',
      first_name: '',
      last_name: '',
      school_class: '',
      date_of_birth: '',
      is_boarder: false,
      is_sponsored: false,
      is_active: true,
    };
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('studentForm', JSON.stringify(form));
    }
  }, [form]);
  // Filters for table
  const [filter, setFilter] = useState({
    school_class: '',
    is_boarder: '', // '', 'boarder', 'day'
    is_sponsored: '', // '', 'sponsored', 'not'
  })

  const [itemsPerPage, setItemsPerPage] = useState(8)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const stu = await loadPagedStudents(schoolId)
      const rawClasses: Record<string, unknown>[] = []
      let cp = 1
      for (;;) {
        const clsRes = await apiFetch(
          `/classes/?school=${encodeURIComponent(schoolId)}&page=${cp}&page_size=100`
        )
        const cj = await clsRes.json()
        if (!cj.success) break
        const chunk = (cj.data ?? []) as Record<string, unknown>[]
        rawClasses.push(...chunk)
        const pag = cj.meta?.pagination as { total_pages?: number } | undefined
        if (!pag?.total_pages || cp >= pag.total_pages) break
        cp += 1
      }
      setClasses(
        rawClasses.map((c) => ({
          id: c.id as number,
          name: String(c.name ?? ''),
          grade_level: String(c.grade_level ?? ''),
        }))
      )
      setStudents(stu)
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
    let filtered = students;
    // Class filter
    if (filter.school_class) {
      filtered = filtered.filter(s => String(s.school_class) === String(filter.school_class));
    }
    // Boarder filter
    if (filter.is_boarder) {
      filtered = filtered.filter(s => filter.is_boarder === 'boarder' ? s.is_boarder : !s.is_boarder);
    }
    // Sponsored filter
    if (filter.is_sponsored) {
      filtered = filtered.filter(s => filter.is_sponsored === 'sponsored' ? s.is_sponsored : !s.is_sponsored);
    }
    // Search
    const q = searchTerm.toLowerCase();
    if (q) {
      filtered = filtered.filter((s) => {
        const name = `${s.first_name} ${s.last_name}`.toLowerCase();
        return (
          name.includes(q) ||
          s.admission_number.toLowerCase().includes(q)
        );
      });
    }
    return filtered;
  }, [students, searchTerm, filter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const openCreate = () => {
    setEditing(null)
    setForm({
      admission_number: '',
      first_name: '',
      last_name: '',
      school_class: classes[0] ? String(classes[0].id) : '',
      date_of_birth: '',
      is_boarder: false,
      is_sponsored: false,
      is_active: true,
    })
    if (typeof window !== 'undefined') window.localStorage.removeItem('studentForm');
    setDialogOpen(true)
  }

  const openEdit = (s: StudentRow) => {
    setEditing(s)
    setForm({
      admission_number: s.admission_number,
      first_name: s.first_name,
      last_name: s.last_name,
      school_class: String(s.school_class),
      date_of_birth: s.date_of_birth ?? '',
      is_boarder: s.is_boarder,
      is_sponsored: s.is_sponsored,
      is_active: s.is_active,
    })
    setDialogOpen(true)
  }

  const save = async () => {
    if (!form.admission_number.trim() || !form.first_name.trim() || !form.last_name.trim()) {
      toast.error('Admission number and names are required')
      return
    }
    if (!form.school_class) {
      toast.error('Select a class')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        school: Number(schoolId),
        school_class: Number(form.school_class),
        admission_number: form.admission_number.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        is_boarder: form.is_boarder,
        is_sponsored: form.is_sponsored,
        is_active: form.is_active,
      }
      if (form.date_of_birth) body.date_of_birth = form.date_of_birth

      if (editing) {
        const res = await apiFetch(`/students/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok || !json.success) throw new Error(json.error?.message || 'Update failed')
        toast.success('Student updated')
      } else {
        const res = await apiFetch('/students/', {
          method: 'POST',
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok || !json.success) throw new Error(json.error?.message || 'Create failed')
        toast.success('Student saved')
      }
      setDialogOpen(false)
      if (typeof window !== 'undefined') window.localStorage.removeItem('studentForm');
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
      const res = await apiFetch(`/students/${deleteTarget.id}/`, { method: 'DELETE' })
      if (!res.ok && res.status !== 204) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error?.message || res.statusText)
      }
      toast.success('Student removed')
      setDeleteTarget(null)
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading students…
      </div>
    )
  }

  // Export handler
  async function handleExport(type: 'pdf' | 'xlsx') {
    if (!schoolId) return;
    const url = `/api/v1/exports/students/students_${schoolId}.${type}`;
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to download');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = window.URL.createObjectURL(blob);
    a.download = `students.${type}`;
    a.click();
  }

  return (
    <div className="space-y-2 w-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">Students</h2>
        <div className="flex gap-2">
          {canEdit && (
            <Button type="button" onClick={openCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              Add student
            </Button>
          )}
          {/* <Button type="button" variant="outline" onClick={() => handleExport('pdf')} className="gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg> PDF
          </Button>
          <Button type="button" variant="outline" onClick={() => handleExport('xlsx')} className="gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg> Excel
          </Button> */}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <select
            className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={filter.school_class}
            onChange={e => {
              setFilter(f => ({ ...f, school_class: e.target.value }))
              setCurrentPage(1)
            }}
          >
            <option value="" className="bg-card text-foreground">All Classes</option>
            {classes.map(c => (
              <option key={c.id} value={c.id} className="bg-card text-foreground">{c.name}{c.grade_level ? ` (${c.grade_level})` : ''}</option>
            ))}
          </select>
          <select
            className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={filter.is_boarder}
            onChange={e => {
              setFilter(f => ({ ...f, is_boarder: e.target.value }))
              setCurrentPage(1)
            }}
          >
            <option value="" className="bg-card text-foreground">All</option>
            <option value="boarder" className="bg-card text-foreground">Boarders</option>
            <option value="day" className="bg-card text-foreground">Day scholars</option>
          </select>
          <select
            className="border rounded px-2 py-1 text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={filter.is_sponsored}
            onChange={e => {
              setFilter(f => ({ ...f, is_sponsored: e.target.value }))
              setCurrentPage(1)
            }}
          >
            <option value="" className="bg-card text-foreground">All</option>
            <option value="sponsored" className="bg-card text-foreground">Sponsored</option>
            <option value="not" className="bg-card text-foreground">Not sponsored</option>
          </select>
          <Input
            placeholder="Search by name or admission number…"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="max-w-md"
          />
        </div>
        <div className="flex items-center gap-2">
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

      <div className="rounded-md border overflow-x-auto w-full">
        {pageSlice.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">No students found.</p>
          </Card>
        ) : (
          <table className="min-w-full w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Admission</th>
                <th className="text-left p-2">Class</th>
                <th className="text-left p-2">Status</th>
                {canEdit && <th className="w-24 p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageSlice.map((student) => (
                <tr key={student.id} className="border-t border-border">
                  <td className="p-2 font-medium text-foreground">
                    {student.first_name} {student.last_name}
                  </td>
                  <td className="p-2 font-mono text-xs">{student.admission_number}</td>
                  <td className="p-2 text-muted-foreground">
                    {student.class_name ?? '—'}{student.grade_level ? ` (${student.grade_level})` : ''}
                  </td>
                  <td className="p-2 text-muted-foreground">
                    {student.is_boarder ? 'Boarder' : 'Day scholar'}
                    {student.is_sponsored ? ' · Sponsored' : ''} · {student.is_active ? 'Active' : 'Inactive'}
                  </td>
                  {canEdit && (
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openEdit(student)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(student)}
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
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white dark:bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit student' : 'Add student'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="adm">Admission number</Label>
              <Input
                id="adm"
                value={form.admission_number}
                onChange={(e) => setForm((f) => ({ ...f, admission_number: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fn">First name</Label>
                <Input
                  id="fn"
                  value={form.first_name}
                  onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ln">Last name</Label>
                <Input
                  id="ln"
                  value={form.last_name}
                  onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cls">Class</Label>
              <select
                id="cls"
                className="flex h-10 w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                value={form.school_class}
                onChange={(e) => setForm((f) => ({ ...f, school_class: e.target.value }))}
              >
                <option value="" className="bg-card text-foreground">Select class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id} className="bg-card text-foreground">
                    {c.name}
                    {c.grade_level ? ` (${c.grade_level})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of birth</Label>
              <Input
                id="dob"
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setForm((f) => ({ ...f, date_of_birth: e.target.value }))}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_boarder}
                  onChange={(e) => setForm((f) => ({ ...f, is_boarder: e.target.checked }))}
                />
                Boarder
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_sponsored}
                  onChange={(e) => setForm((f) => ({ ...f, is_sponsored: e.target.checked }))}
                />
                Sponsored
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                />
                Active
              </label>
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
            <AlertDialogTitle>Delete student?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. The student record will be removed from the system.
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
