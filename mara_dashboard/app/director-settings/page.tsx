'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/app-shell'
import { useApp } from '@/lib/context'
import { apiFetch, getAccessToken } from '@/lib/api'
import { API_BASE } from '@/lib/config'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'

type UserRow = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: string
  school: number | null
  is_active: boolean
}

type SchoolRow = { id: number; name: string }

async function loadAllUsers(): Promise<UserRow[]> {
  const out: UserRow[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(`/users/?page=${page}&page_size=50`)
    const json = await res.json()
    if (!json.success) throw new Error(json.error?.message || 'Failed to load users')
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        username: String(r.username ?? ''),
        email: String(r.email ?? ''),
        first_name: String(r.first_name ?? ''),
        last_name: String(r.last_name ?? ''),
        role: String(r.role ?? ''),
        school: r.school != null ? Number(r.school) : null,
        is_active: r.is_active !== false,
      })
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined
    if (!pag?.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

export default function DirectorSettingsPage() {
  const router = useRouter()
  const { isLoaded, accessToken, role } = useApp()
  const [users, setUsers] = useState<UserRow[]>([])
  const [schools, setSchools] = useState<SchoolRow[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(8)
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'staff',
    school: '',
  })
  const [editUser, setEditUser] = useState<UserRow | null>(null)
  const [editForm, setEditForm] = useState({ password: '', role: '' })
  const [editSaving, setEditSaving] = useState(false)
  const [deleteDialogUser, setDeleteDialogUser] = useState<UserRow | null>(null)
  // Dossier PIN state (global)
  const [pinDialogOpen, setPinDialogOpen] = useState(false)
  const [pinValue, setPinValue] = useState('')
  const [pinStatus, setPinStatus] = useState<string | null>(null)
  const [showPin, setShowPin] = useState(false);
  const isAdmin = role === 'admin'

  const allowed = role === 'director' || role === 'admin'

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      setUsers(await loadAllUsers())
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    if (!accessToken) {
      router.replace('/login')
      return
    }
    if (!allowed) {
      router.replace('/dashboard')
      return
    }
    reload()
  }, [isLoaded, accessToken, allowed, router, reload])

  useEffect(() => {
    let c = false
    async function loadSchools() {
      try {
        const headers: HeadersInit = {}
        const t = getAccessToken()
        if (t) headers.Authorization = `Bearer ${t}`
        const res = await fetch(`${API_BASE}/schools/`, { headers })
        const json = await res.json()
        if (!json.success || c) return
        setSchools((json.data as SchoolRow[]) ?? [])
      } catch {
        /* ignore */
      }
    }
    if (allowed && accessToken) loadSchools()
    return () => {
      c = true
    }
  }, [allowed, accessToken])

  const saveUser = async () => {
    if (!form.username.trim() || !form.password || form.password.length < 8) {
      toast.error('Username and password (min 8 characters) are required')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        username: form.username.trim(),
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        role: form.role,
        is_active: true,
      }
      if (form.school) body.school = Number(form.school)
      else body.school = null
      const res = await apiFetch('/users/', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error?.message || 'Create failed')
      toast.success('User created')
      setDialogOpen(false)
      setForm({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        role: 'staff',
        school: '',
      })
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (user: UserRow) => {
    setEditUser(user)
    setEditForm({ password: '', role: user.role })
  }

  const saveEdit = async () => {
    if (!editUser) return
    setEditSaving(true)
    try {
      const body: Record<string, unknown> = {}
      if (editForm.password) body.password = editForm.password
      if (editForm.role && editForm.role !== editUser.role) body.role = editForm.role
      if (Object.keys(body).length === 0) {
        toast.error('No changes to save')
        setEditSaving(false)
        return
      }
      const res = await apiFetch(`/users/${editUser.id}/`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error?.message || 'Update failed')
      toast.success('User updated')
      setEditUser(null)
      setEditForm({ password: '', role: '' })
      await reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setEditSaving(false)
    }
  }

  const deleteUser = async (user: UserRow) => {
    try {
      const res = await apiFetch(`/users/${user.id}/`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error?.message || 'Delete failed');
      toast.success('User deleted');
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
    setDeleteDialogUser(null);
  }

  if (!isLoaded || !accessToken || !allowed) {
    return null
  }

  // Filtering and pagination logic
  const filtered = users.filter((u) => {
    const q = searchTerm.toLowerCase()
    return (
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.first_name.toLowerCase().includes(q) ||
      u.last_name.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      (schools.find((s) => s.id === u.school)?.name?.toLowerCase().includes(q) ?? false)
    )
  })
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <AppShell>
      <div className="w-full  space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Users &amp; access</h1>
            <p className="text-sm text-muted-foreground">
              Create accounts and assign roles.
              {/* Sidebar visibility can be customized per user in Django admin ( */}
              {/* <code className="text-xs">nav_slugs</code>). */}
            </p>
          </div>
          <div className="flex gap-2">
            {/* <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
              Back to dashboard
            </Button> */}
            {isAdmin && (
              <Button type="button" variant="outline" onClick={() => setPinDialogOpen(true)}>
                Set/Update Dossier PIN
              </Button>
            )}
            <Button type="button" onClick={() => setDialogOpen(true)}>
              New user
            </Button>
          </div>
        </div>

        <Card className="p-4">
          {loading ? (
            <p className="text-muted-foreground">Loading users…</p>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground">No users returned.</p>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                <Input
                  placeholder="Search by username, name, email, role, or school…"
                  value={searchTerm}
                  onChange={e => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="max-w-md"
                />
                <div className="flex items-center gap-2">
                  <label htmlFor="per-page" className="text-sm text-muted-foreground">Per page:</label>
                  <select
                    id="per-page"
                    className="border rounded px-2 py-1 text-sm"
                    value={itemsPerPage}
                    onChange={e => {
                      setItemsPerPage(Number(e.target.value))
                      setCurrentPage(1)
                    }}
                  >
                    {[8, 16, 32, 64].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="p-2">Username</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Role</th>
                      <th className="p-2">School</th>
                      <th className="p-2">Active</th>
                      <th className="p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageSlice.map((u) => (
                      <tr key={u.id} className="border-b border-border">
                        <td className="p-2 font-mono text-xs">{u.username}</td>
                        <td className="p-2">
                          {u.first_name} {u.last_name}
                        </td>
                        <td className="p-2 capitalize">{u.role}</td>
                        <td className="p-2">
                          {u.school != null ? schools.find((s) => s.id === u.school)?.name ?? u.school : '—'}
                        </td>
                        <td className="p-2">{u.is_active ? 'Yes' : 'No'}</td>
                        <td className="p-2 flex flex-col gap-2 min-w-[120px]">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(u)}>
                              Edit
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="font-bold border-2 border-red-600 bg-red-600 text-white hover:bg-red-700 hover:border-red-700"
                                  onClick={() => setDeleteDialogUser(u)}
                                  title="Delete user account"
                                >
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete user?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete user '{u.username}'? This cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setDeleteDialogUser(null)}>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => deleteUser(u)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </td>
      {/* Dossier PIN Modal (global) */}
      {pinDialogOpen && isAdmin && (
        <Dialog open={pinDialogOpen} onOpenChange={setPinDialogOpen}>
          <DialogContent className="max-w-xs bg-card text-foreground">
            <DialogHeader>
              <DialogTitle>Set/Update Dossier PIN</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label>New PIN</Label>
              <div className="relative flex items-center">
                <Input
                  type={showPin ? "text" : "password"}
                  value={pinValue}
                  onChange={e => setPinValue(e.target.value)}
                  minLength={4}
                  maxLength={16}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPin((v) => !v)}
                  tabIndex={0}
                >
                  {showPin ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10 0-1.657.402-3.221 1.125-4.575m2.122-2.122A9.956 9.956 0 0112 3c5.523 0 10 4.477 10 10 0 2.21-.715 4.253-1.925 5.925M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18M9.88 9.88A3 3 0 0112 9c1.657 0 3 1.343 3 3 0 .512-.122.995-.34 1.42M6.53 6.53A9.956 9.956 0 002 12c0 5.523 4.477 10 10 10 2.21 0 4.253-.715 5.925-1.925M15 12a3 3 0 01-6 0" /></svg>
                  )}
                </button>
              </div>
            </div>
            <div className="flex gap-2 mt-2 justify-end">
              <Button onClick={async () => {
                setPinStatus(null);
                try {
                  await apiFetch('/dossier-pin/', {
                    method: 'POST',
                    body: JSON.stringify({ pin: pinValue }),
                    headers: { 'Content-Type': 'application/json' },
                  });
                  setPinStatus('PIN updated successfully!');
                  toast.success('PIN updated successfully!');
                  setTimeout(() => setPinDialogOpen(false), 600);
                } catch (e: any) {
                  setPinStatus(e.message || 'Failed to update PIN');
                  toast.error(e.message || 'Failed to update PIN');
                }
              }}>Save</Button>
              <Button variant="outline" onClick={() => setPinDialogOpen(false)}>
                Cancel
              </Button>
            </div>
            {pinStatus && <div className="mt-2 text-green-600">{pinStatus}</div>}
          </DialogContent>
        </Dialog>
      )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-2 flex justify-end">
                <nav className="inline-flex items-center gap-1" aria-label="Pagination">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="px-2"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </Button>
                  <span className="px-2 text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="px-2"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </nav>
              </div>
            </>
          )}
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white dark:bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create user</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-2">
              <Label htmlFor="nu">Username</Label>
              <Input
                id="nu"
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="em">Email</Label>
              <Input
                id="em"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pw">Password (min 8)</Label>
              <Input
                id="pw"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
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
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              >
                <option value="director">Director</option>
                <option value="admin">Administrator</option>
                <option value="accountant">Accountant</option>
                <option value="teacher">Teacher</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sch">School (optional for director)</Label>
              <select
                id="sch"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.school}
                onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
              >
                <option value="">None</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={saving} onClick={saveUser}>
              {saving ? 'Saving…' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!editUser} onOpenChange={o => { if (!o) setEditUser(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white dark:bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit user</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-role">Role</Label>
              <select
                id="edit-role"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={editForm.role}
                onChange={e => setEditForm(f => ({ ...f, role: e.target.value }))}
              >
                <option value="director">Director</option>
                <option value="admin">Administrator</option>
                <option value="accountant">Accountant</option>
                <option value="teacher">Teacher</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-pw">New Password (leave blank to keep unchanged)</Label>
              <Input
                id="edit-pw"
                type="password"
                autoComplete="new-password"
                value={editForm.password}
                onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={editSaving} onClick={saveEdit}>
              {editSaving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
