// Static subject list (can be replaced with API if model added)
const SUBJECT_OPTIONS = [
  'Mathematics',
  'English',
  'Kiswahili',
  'Biology',
  'Chemistry',
  'Physics',
  'Geography',
  'History',
  'CRE',
  'Business',
  'Agriculture',
  'Computer',
  'Art',
  'Music',
  'French',
  'German',
  'Other',
];
'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  Edit2,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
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
import { useApp } from '@/lib/context'
import { canManageTeachers } from '@/lib/permissions'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { PaginationControls } from '@/components/ui/pagination-controls'

type TeacherRow = {
  id: number
  employee_id: string
  phone: string
  subjects: string
  is_active: boolean
  hired_at?: string | null
  first_name: string
  last_name: string
  email: string
  username: string
}

interface TeachersManagementProps {
  schoolId: string
}

async function loadAllTeachers(school: string): Promise<TeacherRow[]> {
  const out: TeacherRow[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(
      `/teachers/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    )
    const json = await res.json()
    if (!json.success) throw new Error(json.error?.message || 'Failed to load teachers')
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        employee_id: String(r.employee_id ?? ''),
        phone: String(r.phone ?? ''),
        subjects: String(r.subjects ?? ''),
        is_active: r.is_active !== false,
        hired_at: r.hired_at != null ? String(r.hired_at) : null,
        first_name: String(r.first_name ?? ''),
        last_name: String(r.last_name ?? ''),
        email: String(r.email ?? ''),
        username: String(r.username ?? ''),
      })
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined
    if (!pag?.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

export function TeachersManagement({ schoolId }: TeachersManagementProps) {
  const { role } = useApp()
  const canEdit = canManageTeachers(role)
  const [teachers, setTeachers] = useState<TeacherRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<TeacherRow | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TeacherRow | null>(null)

  // Form state with localStorage persistence
  const [form, setForm] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('teacherForm');
      if (saved) return JSON.parse(saved);
    }
    return {
      user_username: '',
      user_email: '',
      user_password: '',
      user_first_name: '',
      user_last_name: '',
      employee_id: '',
      phone: '',
      subjects: '',
      hired_at: '',
      is_active: true,
    };
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('teacherForm', JSON.stringify(form));
    }
  }, [form]);

  // Save form state to localStorage on change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('teacherForm', JSON.stringify(form));
    }
  }, [form]);
  // Helper for multi-select subjects
  function handleSubjectsChange(selected: string[]) {
    setForm((f) => ({ ...f, subjects: selected.join(', ') }));
  }

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      setTeachers(await loadAllTeachers(schoolId))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [schoolId])

  useEffect(() => {
    reload()
    setCurrentPage(1)
  }, [reload])

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return teachers.filter((t) => {
      const name = `${t.first_name} ${t.last_name}`.toLowerCase()
      return (
        !q ||
        name.includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.employee_id.toLowerCase().includes(q) ||
        t.username.toLowerCase().includes(q)
      )
    })
  }, [teachers, searchTerm])

  const openCreate = () => {
    setEditing(null)
    setForm({
      user_username: '',
      user_email: '',
      user_password: '',
      user_first_name: '',
      user_last_name: '',
      employee_id: '',
      phone: '',
      subjects: '',
      hired_at: '',
      is_active: true,
    })
    if (typeof window !== 'undefined') window.localStorage.removeItem('teacherForm');
    setDialogOpen(true)
  }

  const openEdit = (t: TeacherRow) => {
    setEditing(t)
    setForm({
      user_username: t.username,
      user_email: t.email,
      user_password: '',
      user_first_name: t.first_name,
      user_last_name: t.last_name,
      employee_id: t.employee_id,
      phone: t.phone,
      subjects: t.subjects,
      hired_at: t.hired_at ?? '',
      is_active: t.is_active,
    })
    if (typeof window !== 'undefined') window.localStorage.removeItem('teacherForm');
    setDialogOpen(true)
  }

  const save = async () => {
    if (editing) {
      if (!form.employee_id.trim()) {
        toast.error('Employee ID is required')
        return
      }
      setSaving(true)
      try {
        const body: Record<string, unknown> = {
          employee_id: form.employee_id.trim(),
          phone: form.phone,
          subjects: form.subjects,
          is_active: form.is_active,
          user_first_name: form.user_first_name,
          user_last_name: form.user_last_name,
          user_email: form.user_email,
        }
        if (form.hired_at) body.hired_at = form.hired_at
        const res = await apiFetch(`/teachers/${editing.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
        const json = await res.json()
        if (!res.ok || !json.success) throw new Error(json.error?.message || 'Update failed')
        toast.success('Teacher updated')
        setDialogOpen(false)
        if (typeof window !== 'undefined') window.localStorage.removeItem('teacherForm');
        await reload()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Save failed')
      } finally {
        setSaving(false)
      }
      return
    }

    if (!form.user_username.trim() || !form.user_password || form.user_password.length < 8) {
      toast.error('Username and password (min 8 characters) are required')
      return
    }
    if (!form.employee_id.trim()) {
      toast.error('Employee ID is required')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        school: Number(schoolId),
        user_username: form.user_username.trim(),
        user_password: form.user_password,
        user_email: form.user_email,
        user_first_name: form.user_first_name,
        user_last_name: form.user_last_name,
        employee_id: form.employee_id.trim(),
        phone: form.phone,
        subjects: form.subjects,
        is_active: form.is_active,
      }
      if (form.hired_at) body.hired_at = form.hired_at
      const res = await apiFetch('/teachers/', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error?.message || 'Create failed')
      toast.success('Teacher created')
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
      const res = await apiFetch(`/teachers/${deleteTarget.id}/`, { method: 'DELETE' })
      if (!res.ok && res.status !== 204) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error?.message || res.statusText)
      }
      toast.success('Teacher removed')
      setDeleteTarget(null)
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Calculate paginated teachers
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  if (loading && teachers.length === 0) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12">
        <Loader2 className="h-6 w-6 animate-spin" />
        Loading teachers…
      </div>
    )
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-foreground">Teachers</h2>
        {canEdit && (
          <Button type="button" onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add teacher
          </Button>
        )}
      </div>

      <Input
        placeholder="Search by name, email, employee ID, or username…"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="max-w-md"
      />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-2">
        <div className="text-muted-foreground text-sm">Showing {filtered.length} teachers</div>
        <div className="flex items-center gap-2">
          <span className="text-sm">Rows per page:</span>
          <Select value={String(itemsPerPage)} onValueChange={v => { setItemsPerPage(Number(v)); setCurrentPage(1); }}>
            <SelectTrigger className="w-20 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto w-full">
        {paginated.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">No teachers found.</p>
          </Card>
        ) : (
          <table className="min-w-full w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Username</th>
                <th className="text-left p-2">Email</th>
                <th className="text-left p-2">Employee ID</th>
                <th className="text-left p-2">Phone</th>
                <th className="text-left p-2">Subjects</th>
                <th className="text-left p-2">Status</th>
                {canEdit && <th className="w-24 p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {paginated.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <td className="p-2 font-medium text-foreground">{t.first_name} {t.last_name}</td>
                  <td className="p-2 text-muted-foreground">@{t.username}</td>
                  <td className="p-2 text-muted-foreground">{t.email}</td>
                  <td className="p-2 text-muted-foreground">{t.employee_id}</td>
                  <td className="p-2 text-muted-foreground">{t.phone}</td>
                  <td className="p-2">
                    {t.subjects
                      ? t.subjects.split(/[,;]+/).map((subj, i) => (
                          <span
                            key={i}
                            className="inline-block bg-muted px-2 py-0.5 rounded text-xs mr-1 mb-1"
                          >
                            {subj.trim()}
                          </span>
                        ))
                      : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="p-2 text-muted-foreground">{t.is_active ? 'Active' : 'Inactive'}</td>
                  {canEdit && (
                    <td className="p-2">
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => openEdit(t)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(t)}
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

      {/* Pagination controls below the table, right-aligned */}
      <div className="flex justify-end mt-2">
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white dark:bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit teacher' : 'Add teacher'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            {!editing && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="tu">Username (login)</Label>
                  <Input
                    id="tu"
                    autoComplete="off"
                    value={form.user_username}
                    onChange={(e) => setForm((f) => ({ ...f, user_username: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tp">Password (min 8 characters)</Label>
                  <Input
                    id="tp"
                    type="password"
                    autoComplete="new-password"
                    value={form.user_password}
                    onChange={(e) => setForm((f) => ({ ...f, user_password: e.target.value }))}
                  />
                </div>
              </>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tfn">First name</Label>
                <Input
                  id="tfn"
                  value={form.user_first_name}
                  onChange={(e) => setForm((f) => ({ ...f, user_first_name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tln">Last name</Label>
                <Input
                  id="tln"
                  value={form.user_last_name}
                  onChange={(e) => setForm((f) => ({ ...f, user_last_name: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tem">Email</Label>
              <Input
                id="tem"
                type="email"
                value={form.user_email}
                onChange={(e) => setForm((f) => ({ ...f, user_email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eid">Employee ID</Label>
              <Input
                id="eid"
                value={form.employee_id}
                onChange={(e) => setForm((f) => ({ ...f, employee_id: e.target.value }))}
                disabled={!!editing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ph">Phone</Label>
              <Input
                id="ph"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub">Subjects</Label>
              <div className="flex flex-wrap gap-2 mb-1">
                {SUBJECT_OPTIONS.map(subj => (
                  <label key={subj} className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={form.subjects.split(',').map(s => s.trim()).includes(subj)}
                      onChange={e => {
                        const selected = form.subjects.split(',').map(s => s.trim()).filter(Boolean);
                        if (e.target.checked) {
                          handleSubjectsChange([...selected, subj]);
                        } else {
                          handleSubjectsChange(selected.filter(s => s !== subj));
                        }
                      }}
                    />
                    {subj}
                  </label>
                ))}
              </div>
              <Input
                id="sub"
                value={form.subjects}
                onChange={(e) => setForm((f) => ({ ...f, subjects: e.target.value }))}
                placeholder="e.g. Mathematics, English"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hire">Hire date</Label>
              <Input
                id="hire"
                type="date"
                value={form.hired_at}
                onChange={(e) => setForm((f) => ({ ...f, hired_at: e.target.value }))}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              />
              Active
            </label>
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
            <AlertDialogTitle>Delete teacher?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the teacher profile. The linked user account may still exist in the database.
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
