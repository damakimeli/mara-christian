"use client";
import { useEffect, useState } from "react";
import { apiJson } from "@/lib/api";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const DOCUMENT_TYPES = [
  { value: "midterm", label: "Midterm Results" },
  { value: "disciplinary", label: "Disciplinary Letter" },
  { value: "medical", label: "Medical Record" },
  { value: "other", label: "Other" },
];

interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
}

export function UserManagement() {
  // Dossier modal state (moved inside component)
  const [dossierUser, setDossierUser] = useState<User | null>(null);
  const [dossierType, setDossierType] = useState("midterm");
  const [dossierTitle, setDossierTitle] = useState("");
  const [dossierFile, setDossierFile] = useState<File | null>(null);
  const [dossierStatus, setDossierStatus] = useState<string | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwResetStatus, setPwResetStatus] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [editStatus, setEditStatus] = useState<string | null>(null);
  const [pinDialogUser, setPinDialogUser] = useState<User | null>(null);
  const [pinValue, setPinValue] = useState("");
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  function handleOpenDossier(u: User) {
    setDossierUser(u);
    setDossierType("midterm");
    setDossierTitle("");
    setDossierFile(null);
    setDossierStatus(null);
  }

  async function handleDossierSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dossierUser || !dossierFile) {
      setDossierStatus("All fields required");
      return;
    }
    setDossierLoading(true);
    setDossierStatus(null);
    try {
      const form = new FormData();
      form.append("student", dossierUser.id);
      form.append("doc_type", dossierType);
      form.append("title", dossierTitle);
      form.append("file", dossierFile);
      // Use fetch directly for multipart
      const token = typeof window !== "undefined" ? sessionStorage.getItem("access") : null;
      const res = await fetch(`/api/v1/student-documents/`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: form,
      });
      if (!res.ok) {
        let msg = "Failed to create dossier";
        try {
          const j = await res.json();
          msg = j.error?.message || res.statusText;
        } catch {}
        throw new Error(msg);
      }
      setDossierStatus("Dossier created successfully!");
      toast.success("Dossier created successfully!");
      setTimeout(() => setDossierUser(null), 800);
    } catch (e: any) {
      setDossierStatus(e.message || "Failed to create dossier");
      toast.error(e.message || "Failed to create dossier");
    } finally {
      setDossierLoading(false);
    }
  }

  async function fetchUsers() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson<User[]>(
        `/users/?search=${encodeURIComponent(search)}`
      );
      setUsers(data);
    } catch (e: any) {
      setError(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchUsers();
  }

  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setPwResetStatus(null);
    try {
      await apiJson(`/users/${selectedUser.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ password: newPassword }),
        headers: { "Content-Type": "application/json" },
      });
      setPwResetStatus("Password reset successfully!");
      toast.success("Password reset successfully!");
      setNewPassword("");
      setTimeout(() => setSelectedUser(null), 600); // Auto-close modal after toast
      fetchUsers();
    } catch (e: any) {
      setPwResetStatus(e.message || "Failed to reset password");
      toast.error(e.message || "Failed to reset password");
    }
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editUser) return;
    setEditStatus(null);
    try {
      await apiJson(`/users/${editUser.id}/`, {
        method: "PATCH",
        body: JSON.stringify(editForm),
        headers: { "Content-Type": "application/json" },
      });
      setEditStatus("User updated successfully!");
      toast.success("User updated successfully!");
      setTimeout(() => {
        setEditUser(null);
        setEditForm({});
      }, 600); // Auto-close modal after toast
      fetchUsers();
    } catch (e: any) {
      setEditStatus(e.message || "Failed to update user");
      toast.error(e.message || "Failed to update user");
    }
  }

  async function handleToggleActive(u: User) {
    try {
      await apiJson(`/users/${u.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !u.is_active }),
        headers: { "Content-Type": "application/json" },
      });
      toast.success(`User ${u.is_active ? "deactivated" : "activated"}!`);
      fetchUsers();
    } catch (e: any) {
      toast.error(e.message || "Failed to update user status");
    }
  }

  async function handleDeleteUser(u: User) {
    if (!window.confirm(`Are you sure you want to delete user ${u.username}?`)) return;
    try {
      await apiJson(`/users/${u.id}/`, { method: "DELETE" });
      toast.success("User deleted");
      fetchUsers();
    } catch (e: any) {
      toast.error(e.message || "Failed to delete user");
    }
  }

  function handleManagePin(u: User) {
    setPinDialogUser(u);
    setPinValue("");
    setPinStatus(null);
  }

  async function handlePinSave() {
    if (!pinDialogUser) return;
    setPinStatus(null);
    try {
      await apiJson(`/students/set_vault_pin/`, {
        method: "POST",
        body: JSON.stringify({ pin: pinValue }),
        headers: { "Content-Type": "application/json" },
      });
      setPinStatus("PIN updated successfully!");
      toast.success("PIN updated successfully!");
      setTimeout(() => {
        setPinDialogUser(null);
        setPinValue("");
      }, 600); // Auto-close modal after toast
    } catch (e: any) {
      setPinStatus(e.message || "Failed to update PIN");
      toast.error(e.message || "Failed to update PIN");
    }
  }

  return (
    <Card className="p-6 max-w-3xl mx-auto mt-8">
      <h2 className="text-xl font-bold mb-4">User Management</h2>
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <Input
          placeholder="Search by username, email, or name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button type="submit" disabled={loading}>Search</Button>
      </form>
      {error && <div className="text-destructive mb-2">{error}</div>}
      {loading ? (
        <div>Loading users…</div>
      ) : (
        <table className="w-full text-sm mb-4">
          <thead>
            <tr>
              <th className="text-left">Username</th>
              <th className="text-left">Email</th>
              <th className="text-left">Name</th>
              <th className="text-left">Role</th>
              <th className="text-left">Status</th>
              <th></th>
              <th></th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.first_name} {u.last_name}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? "Active" : "Inactive"}</td>
                <td>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedUser(u)}
                  >
                    Reset Password
                  </Button>
                </td>
                <td>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setEditUser(u); setEditForm(u); }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={u.is_active ? "destructive" : "default"}
                    onClick={() => handleToggleActive(u)}
                  >
                    {u.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </td>
                <td>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="w-full font-bold border-2 border-red-600 bg-red-600 text-white hover:bg-red-700 hover:border-red-700"
                    onClick={() => handleDeleteUser(u)}
                    title="Delete user account"
                  >
                    Delete
                  </Button>
                </td>
                <td className="flex flex-col gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleManagePin(u)}
                  >
                    Manage PIN
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => handleOpenDossier(u)}
                  >
                    Create Dossier
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selectedUser && (
        <form onSubmit={handlePasswordReset} className="border rounded p-4 mb-4">
          <h3 className="font-semibold mb-2">
            Reset Password for {selectedUser.username}
          </h3>
          <Label>New Password</Label>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
          <div className="flex gap-2 mt-2">
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => setSelectedUser(null)}>
              Cancel
            </Button>
          </div>
          {pwResetStatus && <div className="mt-2 text-green-600">{pwResetStatus}</div>}
        </form>
      )}
      {editUser && (
        <form onSubmit={handleEditSubmit} className="border rounded p-4 mb-4">
          <h3 className="font-semibold mb-2">Edit User: {editUser.username}</h3>
          <Label>Username</Label>
          <Input
            value={editForm.username || ""}
            onChange={(e) => setEditForm((f) => ({ ...f, username: e.target.value }))}
            required
          />
          <Label>Email</Label>
          <Input
            value={editForm.email || ""}
            onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
          <Label>First Name</Label>
          <Input
            value={editForm.first_name || ""}
            onChange={(e) => setEditForm((f) => ({ ...f, first_name: e.target.value }))}
            required
          />
          <Label>Last Name</Label>
          <Input
            value={editForm.last_name || ""}
            onChange={(e) => setEditForm((f) => ({ ...f, last_name: e.target.value }))}
            required
          />
          <Label>Role</Label>
          <Input
            value={editForm.role || ""}
            onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
            required
          />
          <div className="flex gap-2 mt-2">
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
          </div>
          {editStatus && <div className="mt-2 text-green-600">{editStatus}</div>}
        </form>
      )}
      {pinDialogUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <div className="bg-white p-6 rounded shadow max-w-xs w-full">
            <h3 className="font-semibold mb-2">Manage Dossier PIN</h3>
            <Label>Set New PIN</Label>
            <Input
              type="password"
              value={pinValue}
              onChange={(e) => setPinValue(e.target.value)}
              minLength={4}
              maxLength={16}
              required
            />
            <div className="flex gap-2 mt-2">
              <Button onClick={handlePinSave}>Save</Button>
              <Button variant="outline" onClick={() => setPinDialogUser(null)}>
                Cancel
              </Button>
            </div>
            {pinStatus && <div className="mt-2 text-green-600">{pinStatus}</div>}
          </div>
        </div>
      )}

      {dossierUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <form
            className="bg-white p-6 rounded shadow max-w-xs w-full"
            onSubmit={handleDossierSubmit}
          >
            <h3 className="font-semibold mb-2">Create Dossier for {dossierUser.username}</h3>
            <Label>Type</Label>
            <select
              className="block w-full border rounded px-2 py-1 mb-2"
              value={dossierType}
              onChange={e => setDossierType(e.target.value)}
              required
            >
              {DOCUMENT_TYPES.map(dt => (
                <option key={dt.value} value={dt.value}>{dt.label}</option>
              ))}
            </select>
            <Label>Title</Label>
            <Input
              value={dossierTitle}
              onChange={e => setDossierTitle(e.target.value)}
              required
            />
            <Label>File</Label>
            <Input
              type="file"
              accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*"
              onChange={e => setDossierFile(e.target.files?.[0] || null)}
              required
            />
            <div className="flex gap-2 mt-2">
              <Button type="submit" disabled={dossierLoading}>Save</Button>
              <Button type="button" variant="outline" onClick={() => setDossierUser(null)}>
                Cancel
              </Button>
            </div>
            {dossierStatus && <div className="mt-2 text-green-600">{dossierStatus}</div>}
          </form>
        </div>
      )}
    </Card>
  );
}
