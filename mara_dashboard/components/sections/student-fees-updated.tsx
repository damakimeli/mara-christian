'use client'

import { useEffect, useMemo, useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
// Payment method options (backend must support this field for persistence)

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { apiFetch } from '@/lib/api'
import { ChevronRight, Eye, Loader2, Download } from 'lucide-react'
// Helper for export
async function handleExport(type: 'pdf' | 'xlsx', schoolId: string) {
  const url = `/exports/students/fees_${schoolId}.${type}`;
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to download');
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = window.URL.createObjectURL(blob);
  a.download = `student-fees.${type}`;
  a.click();
}

interface StudentFeesProps {

  schoolId: string | null
  onStudentClick: (studentId: string) => void
}



type StudentRow = {
  id: number
  school_class: number
  admission_number: string
  first_name: string
  last_name: string
  class_name?: string
  grade_level?: string
  is_boarder: boolean
  is_sponsored: boolean
}

const PAYMENT_METHODS = [
  { value: 'mpesa', label: 'Mpesa' },
  { value: 'bank', label: 'Bank' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Other' },
]

async function loadStudentsSchool(school: string): Promise<StudentRow[]> {
  const out: StudentRow[] = [];
  let page = 1;
  for (;;) {
    const res = await apiFetch(
      `/students/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    );
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Failed to load students');
    const chunk = (json.data ?? []) as Record<string, unknown>[];
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        school_class: Number(r.school_class),
        admission_number: String(r.admission_number ?? ''),
        first_name: String(r.first_name ?? ''),
        last_name: String(r.last_name ?? ''),
        class_name: r.class_name != null ? String(r.class_name) : undefined,
        grade_level: r.grade_level != null ? String(r.grade_level) : undefined,
        is_boarder: Boolean(r.is_boarder),
        is_sponsored: Boolean(r.is_sponsored),
      });
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined;
    if (!pag?.total_pages || page >= pag.total_pages) break;
    page += 1;
  }
  return out;
}

type ClassOpt = { id: number; name: string; grade_level: string }

async function loadClassesSchool(school: string): Promise<ClassOpt[]> {
  const out: ClassOpt[] = []
  let page = 1
  for (;;) {
    const res = await apiFetch(
      `/classes/?school=${encodeURIComponent(school)}&page=${page}&page_size=100`
    )
    const json = await res.json()
    if (!json.success) break
    const chunk = (json.data ?? []) as Record<string, unknown>[]
    for (const r of chunk) {
      out.push({
        id: r.id as number,
        name: String(r.name ?? ''),
        grade_level: String(r.grade_level ?? ''),
      })
    }
    const pag = json.meta?.pagination as { total_pages?: number } | undefined
    if (!pag?.total_pages || page >= pag.total_pages) break
    page += 1
  }
  return out
}

export function StudentFeesUpdated({ schoolId, onStudentClick }: StudentFeesProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [students, setStudents] = useState<StudentRow[]>([])
  const [classes, setClasses] = useState<ClassOpt[]>([])
  const [classFilter, setClassFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [addFeeOpen, setAddFeeOpen] = useState(false)
  // Add Fee form state with localStorage persistence
  const [feeForm, setFeeForm] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('addFeeForm');
      if (saved) return JSON.parse(saved);
    }
    return { student: '', amount: '', method: '', reference: '', receipt_number: '', mpesa_code: '', term: '' };
  });
  const [feeReceiptFile, setFeeReceiptFile] = useState<File | null>(null);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('addFeeForm', JSON.stringify(feeForm));
    }
  }, [feeForm]);
  const [feeSubmitting, setFeeSubmitting] = useState(false)
  const [feeError, setFeeError] = useState<string | null>(null)
  const itemsPerPage = 10
  // Student search for modal
  const studentOptions = useMemo(() => students.map(s => ({
    value: String(s.id),
    label: `${s.admission_number} - ${s.first_name} ${s.last_name}`,
    admission_number: s.admission_number,
    first_name: s.first_name,
    last_name: s.last_name,
  })), [students]);

  // Term options: get all unique terms from classes (or fetch separately if needed)
  const [terms, setTerms] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    // Fetch terms for the school
    async function fetchTerms() {
      if (!schoolId) return setTerms([]);
      try {
        const res = await apiFetch(`/terms/?school=${encodeURIComponent(schoolId)}&page_size=100`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setTerms(json.data.map((t: any) => ({ id: String(t.id), name: t.name })));
        } else {
          setTerms([]);
        }
      } catch {
        setTerms([]);
      }
    }
    fetchTerms();
  }, [schoolId]);
  // Handle fee form submit
  async function handleFeeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeeSubmitting(true);
    setFeeError(null);
    try {
      // Validate required fields for payment method
      if (!feeForm.student) {
        setFeeError('Student is required.');
        setFeeSubmitting(false);
        return;
      }
      if (!feeForm.term) {
        setFeeError('Term is required.');
        setFeeSubmitting(false);
        return;
      }
      if (feeForm.method === 'bank' && !feeForm.receipt_number) {
        setFeeError('Bank receipt number is required.');
        setFeeSubmitting(false);
        return;
      }
      if (feeForm.method === 'mpesa' && !feeForm.mpesa_code) {
        setFeeError('Mpesa code is required.');
        setFeeSubmitting(false);
        return;
      }
      const formData = new FormData();
      formData.append('student', feeForm.student); // student ID as string
      formData.append('term', feeForm.term); // term ID as string
      formData.append('amount_kes', feeForm.amount);
      formData.append('receipt_reference', feeForm.reference);
      formData.append('payment_method', feeForm.method);
      if (feeForm.method === 'bank') {
        formData.append('receipt_number', feeForm.receipt_number);
      }
      if (feeForm.method === 'mpesa') {
        formData.append('mpesa_code', feeForm.mpesa_code);
      }
      if (feeReceiptFile) {
        formData.append('receipt_file', feeReceiptFile);
      }
      const res = await apiFetch('/payments/', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || 'Failed to add payment');
      setAddFeeOpen(false);
      setFeeForm({ student: '', amount: '', method: '', reference: '', receipt_number: '', mpesa_code: '', term: '' });
      setFeeReceiptFile(null);
      if (typeof window !== 'undefined') window.localStorage.removeItem('addFeeForm');
      // Optionally reload students/payments here
    } catch (err: any) {
      setFeeError(err.message || 'Error');
    } finally {
      setFeeSubmitting(false);
    }
  }

  useEffect(() => {
    if (!schoolId) {
      setStudents([])
      setClasses([])
      setLoading(false)
      return
    }
    let c = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [stu, cls] = await Promise.all([loadStudentsSchool(schoolId), loadClassesSchool(schoolId)])
        if (!c) {
          setStudents(stu)
          setClasses(cls)
        }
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

  useEffect(() => {
    setClassFilter('')
    setCurrentPage(1)
  }, [schoolId])

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase()
    const cid = classFilter ? Number(classFilter) : null
    return students.filter((s) => {
      const name = `${s.first_name} ${s.last_name}`.toLowerCase()
      const matchQ = !q || name.includes(q) || s.admission_number.toLowerCase().includes(q)
      const matchC = cid == null || !Number.isFinite(cid) || s.school_class === cid
      return matchQ && matchC
    })
  }, [students, searchTerm, classFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage))
  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  if (!schoolId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student fees</CardTitle>
          <CardDescription>Select a school in the header to load students.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading students…
      </div>
    )
  }

  if (error) {
    return <Card className="p-6 text-destructive">Students: {error}</Card>
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Student fees</h2>
          <p className="text-muted-foreground text-sm">Open a student to see term balances.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setAddFeeOpen(true)} variant="default">Add Fee</Button>
          {/* <Button variant="outline" onClick={() => handleExport('pdf', schoolId!)} title="Export as PDF">
            <Download className="h-4 w-4 mr-1" /> PDF
          </Button>
          <Button variant="outline" onClick={() => handleExport('xlsx', schoolId!)} title="Export as Excel">
            <Download className="h-4 w-4 mr-1" /> Excel
          </Button> */}
        </div>
      </div>
      {/* Add Fee Modal */}
      <Dialog open={addFeeOpen} onOpenChange={setAddFeeOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleFeeSubmit} className="space-y-4">
            <h3 className="text-lg font-semibold mb-2">Add Fee Payment</h3>
            <div>
              <Label htmlFor="fee-student">Student</Label>
              <Input
                id="fee-student"
                list="fee-student-list"
                placeholder="Search admission or name..."
                value={
                  studentOptions.find(opt => opt.value === feeForm.student)?.label || feeForm.student
                }
                onChange={e => {
                  const val = e.target.value;
                  const found = studentOptions.find(opt =>
                    opt.label === val || opt.value === val ||
                    val === `${opt.admission_number} - ${opt.first_name} ${opt.last_name}`
                  );
                  setFeeForm(f => ({ ...f, student: found ? found.value : val }));
                }}
                autoComplete="off"
                required
              />
              <datalist id="fee-student-list">
                {studentOptions.map(opt => (
                  <option key={opt.value} value={opt.label}>{opt.label}</option>
                ))}
              </datalist>
            </div>
            <div>
              <Label htmlFor="fee-term">Term</Label>
              <select
                id="fee-term"
                value={feeForm.term}
                onChange={e => setFeeForm(f => ({ ...f, term: e.target.value }))}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select term</option>
                {terms.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="fee-amount">Amount (KES)</Label>
              <Input
                id="fee-amount"
                type="number"
                min="0"
                step="0.01"
                value={feeForm.amount}
                onChange={e => setFeeForm(f => ({ ...f, amount: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="fee-method">Payment Method</Label>
              <select
                id="fee-method"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={feeForm.method}
                onChange={e => setFeeForm(f => ({ ...f, method: e.target.value, receipt_number: '', mpesa_code: '' }))}
                required
              >
                <option value="">Select method</option>
                {PAYMENT_METHODS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            {/* Show receipt number for bank, mpesa code for mpesa */}
            {feeForm.method === 'bank' && (
              <div>
                <Label htmlFor="fee-receipt-number">Bank Receipt Number</Label>
                <Input
                  id="fee-receipt-number"
                  value={feeForm.receipt_number}
                  onChange={e => setFeeForm(f => ({ ...f, receipt_number: e.target.value }))}
                  required
                />
              </div>
            )}
            {feeForm.method === 'mpesa' && (
              <div>
                <Label htmlFor="fee-mpesa-code">Mpesa Code</Label>
                <Input
                  id="fee-mpesa-code"
                  value={feeForm.mpesa_code}
                  onChange={e => setFeeForm(f => ({ ...f, mpesa_code: e.target.value }))}
                  required
                />
              </div>
            )}
            <div>
              <Label htmlFor="fee-receipt-file">Receipt (optional, file or image)</Label>
              <input
                id="fee-receipt-file"
                type="file"
                accept="image/*,application/pdf"
                onChange={e => {
                  if (e.target.files && e.target.files[0]) {
                    setFeeReceiptFile(e.target.files[0]);
                  } else {
                    setFeeReceiptFile(null);
                  }
                }}
                className="border border-input rounded-md px-3 py-2 text-sm"
              />
              {feeReceiptFile && (
                <span className="text-xs text-muted-foreground mt-1">Selected: {feeReceiptFile.name}</span>
              )}
            </div>
            <div>
              <Label htmlFor="fee-reference">Reference/Notes</Label>
              <Input
                id="fee-reference"
                value={feeForm.reference}
                onChange={e => setFeeForm(f => ({ ...f, reference: e.target.value }))}
              />
            </div>
            {feeError && <div className="text-destructive text-sm">{feeError}</div>}
            <Button type="submit" disabled={feeSubmitting} className="w-full">{feeSubmitting ? 'Saving...' : 'Add Payment'}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Card>
        <CardContent className="pt-4">
          <div className="grid gap-4 sm:grid-cols-2"></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fee-search">Search</Label>
              <Input
                id="fee-search"
                placeholder="Name or admission number…"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee-class ">Class</Label>
              <select
                id="fee-class"
                className="flex h-10 mb-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={classFilter}
                onChange={(e) => {
                  setClassFilter(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option  value="">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.grade_level ? ` (${c.grade_level})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3">Student</th>
                  <th className="text-left p-3">Admission</th>
                  <th className="text-left p-3">Class</th>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Last Payment</th>
                  <th className="text-left p-3">Amount</th>
                  <th className="text-left p-3">Method</th>
                  <th className="text-left p-3">Date</th>
                  <th className="p-3 w-24" />
                </tr>
              </thead>
              <tbody>
                {pageSlice.map((s) => {
                  // Placeholder: Replace with real payment data if available from API
                  const lastPayment = null; // TODO: fetch last payment for student
                  return (
                    <tr key={s.id} className="border-t border-border">
                      <td className="p-3">{s.first_name} {s.last_name}</td>
                      <td className="p-3 font-mono text-xs">{s.admission_number}</td>
                      <td className="p-3 text-muted-foreground">{s.class_name ?? '—'} {s.grade_level ? `(${s.grade_level})` : ''}</td>
                      <td className="p-3 text-xs">{s.is_boarder ? 'Boarder' : 'Day'}{s.is_sponsored ? ' · Sponsored' : ''}</td>
                      <td className="p-3">{lastPayment ? lastPayment.receipt_reference : <span className="text-muted-foreground">—</span>}</td>
                      <td className="p-3">{lastPayment ? lastPayment.amount_kes : <span className="text-muted-foreground">—</span>}</td>
                      <td className="p-3">{lastPayment ? lastPayment.payment_method : <span className="text-muted-foreground">—</span>}</td>
                      <td className="p-3">{lastPayment ? (new Date(lastPayment.paid_at)).toLocaleDateString() : <span className="text-muted-foreground">—</span>}</td>
                      <td className="p-3">
                        <Button variant="ghost" size="sm" onClick={() => onStudentClick(String(s.id))}>
                          <Eye className="h-4 w-4 mr-1" />
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default StudentFeesUpdated;
