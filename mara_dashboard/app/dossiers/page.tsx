"use client";


import { useState, useEffect, useRef } from "react";
import { PaginationControls } from '@/components/ui/pagination-controls';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent } from '@/components/ui/dialog';
// Helper for verifying PIN
async function verifyVaultPin(studentId: string, pin: string): Promise<boolean> {
  try {
    // Use apiFetch to get the raw response and check for {success: true}
    const rawRes = await apiFetch(`/students/${studentId}/verify_vault_pin/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    if (!rawRes.ok) return false;
    const json = await rawRes.json();
    if (json && json.success === true) return true;
    return false;
  } catch {
    return false;
  }
}
import { DocumentVault } from '@/components/sections/document-vault';
import { apiJson, apiFetch } from "@/lib/api";
import { StudentDiscounts } from '@/components/sections/student-discounts';

export default function StudentDossiersPage() {
    // Debounce timer ref
    const debounceRef = useRef<NodeJS.Timeout | null>(null);
  // PIN dialog state
  const [pinDialogOpen, setPinDialogOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [showPin, setShowPin] = useState(false);

  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("");
  const [sponsored, setSponsored] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultStudent, setVaultStudent] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch students from backend
  const fetchStudents = async (params?: { search?: string; grade?: string; sponsored?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams();
      if (params?.search) query.append("search", params.search);
      if (params?.grade) query.append("grade_level", params.grade);
      if (params?.sponsored === "yes") query.append("is_sponsored", "true");
      if (params?.sponsored === "no") query.append("is_sponsored", "false");
      const url = `/students/?${query.toString()}`;
      // Debug log
      // eslint-disable-next-line no-console
      console.log('Fetching students:', url);
      const data = await apiJson<any[]>(url);
      // eslint-disable-next-line no-console
      console.log('Fetched students:', data);
      setStudents(data);
      setCurrentPage(1);
    } catch (e: any) {
      setError(e.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced search trigger
  const triggerSearch = (next: { search?: string; grade?: string; sponsored?: string }) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchStudents(next);
    }, 400);
  };

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(students.length / itemsPerPage));
  const pageSlice = students.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // When vaultOpen is set, require PIN before unlocking
  useEffect(() => {
    if (vaultOpen) {
      setVaultUnlocked(false);
      setPinDialogOpen(true);
      setPinInput('');
      setPinError(null);
    } else {
      setVaultUnlocked(false);
      setPinDialogOpen(false);
    }
  }, [vaultOpen, vaultStudent]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaultStudent) return;
    if (!pinInput || pinInput.trim() === "") {
      setPinError("PIN is required.");
      return;
    }
    setPinError(null);
    const ok = await verifyVaultPin(String(vaultStudent.id), pinInput);
    if (ok) {
      setVaultUnlocked(true);
      setPinDialogOpen(false);
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  return (
    <AppShell>
      <div className="w-full mx-auto py-8 space-y-6">
        <h1 className="text-2xl font-bold mb-4">Student Files & Academic Dossiers</h1>
        <Card className="p-6 space-y-4">
          <form className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end" onSubmit={e => e.preventDefault()}>
            <div className="flex flex-col space-y-1">
              <Label htmlFor="search">Search Students</Label>
              <Input
                id="search"
                placeholder="Name, ID, or keyword..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  triggerSearch({ search: e.target.value, grade, sponsored });
                }}
                className="min-w-[180px]"
              />
            </div>
            <div className="flex flex-col space-y-1">
              <Label htmlFor="grade">Grade Level</Label>
              <select
                id="grade"
                className="w-full border rounded p-2 bg-background text-foreground dark:bg-zinc-900 dark:text-zinc-100 min-w-[120px]"
                value={grade}
                onChange={e => {
                  setGrade(e.target.value);
                  triggerSearch({ search, grade: e.target.value, sponsored });
                }}
              >
                <option value="">All</option>
                <option value="1">Grade 1</option>
                <option value="2">Grade 2</option>
                <option value="3">Grade 3</option>
                {/* ...more grades */}
              </select>
            </div>
            <div className="flex flex-col space-y-1">
              <Label htmlFor="sponsored">Sponsored</Label>
              <select
                id="sponsored"
                className="w-full border rounded p-2 bg-background text-foreground dark:bg-zinc-900 dark:text-zinc-100 min-w-[120px]"
                value={sponsored}
                onChange={e => {
                  setSponsored(e.target.value);
                  triggerSearch({ search, grade, sponsored: e.target.value });
                }}
              >
                <option value="">All</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </form>
        </Card>
        <Card className="p-6 mt-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-2">
            <div className="text-muted-foreground text-sm">Showing {students.length} students</div>
            <div className="flex items-center gap-2">
              <span className="text-sm">Rows per page:</span>
              <Select value={String(itemsPerPage)} onValueChange={v => setItemsPerPage(Number(v))}>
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
          {loading ? (
            <div className="text-center py-8">Loading students...</div>
          ) : error ? (
            <div className="text-destructive text-center py-8">{error}</div>
          ) : students.length === 0 ? (
            <div className="text-muted-foreground text-center py-8">No students found.</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admission #</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Sponsored</TableHead>
                    <TableHead>Boarder</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Documents</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageSlice.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>{s.admission_number}</TableCell>
                      <TableCell>{s.first_name} {s.last_name}</TableCell>
                      <TableCell>{s.grade_level || '-'}</TableCell>
                      <TableCell>{s.class_name || '-'}</TableCell>
                      <TableCell>{s.is_sponsored ? 'Yes' : 'No'}</TableCell>
                      <TableCell>{s.is_boarder ? 'Yes' : 'No'}</TableCell>
                      <TableCell>{s.is_active ? 'Active' : 'Inactive'}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-900"
                            onClick={() => { setVaultStudent(s); setVaultOpen(true); }}
                          >
                            View Vault
                          </Button>
                          {/* <Button size="sm" variant="ghost" title="Upload Dossier" onClick={() => TODO: trigger upload for this student}> */}
                            {/* <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" /></svg>
                          </Button> */}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </Card>
        {/* PIN Dialog */}
        <Dialog open={pinDialogOpen} onOpenChange={v => { setPinDialogOpen(v); if (!v) setVaultOpen(false); }}>
          <DialogContent className="max-w-xs">
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <h2 className="text-lg font-semibold">Enter Vault PIN</h2>
              <div className="relative flex items-center">
                <Input
                  type={showPin ? "text" : "password"}
                  autoFocus
                  placeholder="Enter PIN"
                  value={pinInput}
                  onChange={e => setPinInput(e.target.value)}
                  maxLength={8}
                  className="pr-10"
                />
                <button
                  type="button"
                  aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPin(v => !v)}
                  tabIndex={0}
                >
                  {showPin ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10 0-1.657.402-3.221 1.125-4.575m2.122-2.122A9.956 9.956 0 0112 3c5.523 0 10 4.477 10 10 0 2.21-.715 4.253-1.925 5.925M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18M9.88 9.88A3 3 0 0112 9c1.657 0 3 1.343 3 3 0 .512-.122.995-.34 1.42M6.53 6.53A9.956 9.956 0 002 12c0 5.523 4.477 10 10 10 2.21 0 4.253-.715 5.925-1.925M15 12a3 3 0 01-6 0" /></svg>
                  )}
                </button>
              </div>
              {pinError && <div className="text-destructive text-sm">{pinError}</div>}
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="ghost" onClick={() => { setPinDialogOpen(false); setVaultOpen(false); }}>Cancel</Button>
                <Button type="submit">Unlock</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        {/* Vault Dialog (only if unlocked) */}
        <Dialog open={vaultOpen && vaultUnlocked} onOpenChange={setVaultOpen}>
          <DialogContent className="max-w-2xl">
            {vaultStudent && (
              <>
                <StudentDiscounts studentId={String(vaultStudent.id)} />
                <DocumentVault studentId={String(vaultStudent.id)} schoolId={String(vaultStudent.school || vaultStudent.school_id || '')} />
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
