'use client';

import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { apiFetch } from '@/lib/api';

import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const grades = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

import { useEffect } from 'react';

const PAYMENT_METHODS = [
  { value: 'mpesa', label: 'Mpesa' },
  { value: 'bank', label: 'Bank' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Other' },
];

type StudentApi = {
  id: number;
  admission_number: string;
  first_name: string;
  last_name: string;
  school_class: number;
  class_name?: string;
  grade_level?: string;
  parent?: string;
  phone?: string;
  is_boarder: boolean;
  is_sponsored: boolean;
  financial_by_term?: any[];
};

const BOARDER_LABEL = 'Boarder';
const DAY_LABEL = 'Day Scholar';
const SPONSORED_LABEL = 'Sponsored';

export default function StudentFeesSection() {
  const [students, setStudents] = useState<StudentApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const [selectedGrade, setSelectedGrade] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [addFeeOpen, setAddFeeOpen] = useState(false);
  const [feeForm, setFeeForm] = useState({
    student: '',
    amount: '',
    method: '',
    reference: '',
    receipt_number: '', // for bank
    mpesa_code: '',     // for mpesa
  });
  const [feeReceiptFile, setFeeReceiptFile] = useState<File | null>(null);
  const [feeSubmitting, setFeeSubmitting] = useState(false);
  const [feeError, setFeeError] = useState<string | null>(null);
  const router = useRouter();
  const params = useSearchParams();
  const studentIdParam = params.get('studentId');
  const selectedStudent = students.find((s) => String(s.id) === studentIdParam) || null;
  // Student options for modal
  const studentOptions = students.map(s => ({
    value: String(s.id),
    label: `${s.admission_number} - ${s.first_name} ${s.last_name}`
  }));

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiFetch('/students/?page_size=1000')
      .then(res => res.json())
      .then(json => {
        if (!json.success) throw new Error(json.error?.message || 'Failed to load students');
        setStudents(json.data);
        // Set default grade to first available
        if (json.data.length && !selectedGrade) {
          setSelectedGrade(json.data[0].grade_level || '');
        }
      })
      .catch(e => setError(e.message || 'Failed to load students'))
      .finally(() => setLoading(false));
  }, []);

  async function handleFeeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeeSubmitting(true);
    setFeeError(null);
    try {
      // Validate required fields for payment method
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
      formData.append('student', feeForm.student);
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
      const res = await apiFetch('/api/v1/finance/payments/', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || 'Failed to add payment');
      setAddFeeOpen(false);
      setFeeForm({ student: '', amount: '', method: '', reference: '', receipt_number: '', mpesa_code: '' });
      setFeeReceiptFile(null);
      // Optionally reload data here
    } catch (err: any) {
      setFeeError(err.message || 'Error');
    } finally {
      setFeeSubmitting(false);
    }
  }

  const filteredStudents = students.filter(
    (student) =>
      (selectedGrade ? student.grade_level === selectedGrade : true) &&
      (`${student.first_name} ${student.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.admission_number?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading students…</div>;
  if (error) return <div className="p-8 text-center text-destructive">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Student Fees</h2>
        <Button onClick={() => setAddFeeOpen(true)} variant="default">Add Fee</Button>
      </div>
      {/* Add Fee Modal */}
      <Dialog open={addFeeOpen} onOpenChange={setAddFeeOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleFeeSubmit} className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Add Fee Payment</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="fee-student">Student</Label>
                <Input
                  id="fee-student"
                  list="fee-student-list"
                  placeholder="Search admission or name..."
                  value={feeForm.student}
                  onChange={e => setFeeForm(f => ({ ...f, student: e.target.value }))}
                  required
                />
                <datalist id="fee-student-list">
                  {studentOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </datalist>
              </div>
              <div className="flex flex-col gap-1">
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
              <div className="flex flex-col gap-1">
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
                <div className="flex flex-col gap-1">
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
                <div className="flex flex-col gap-1">
                  <Label htmlFor="fee-mpesa-code">Mpesa Code</Label>
                  <Input
                    id="fee-mpesa-code"
                    value={feeForm.mpesa_code}
                    onChange={e => setFeeForm(f => ({ ...f, mpesa_code: e.target.value }))}
                    required
                  />
                </div>
              )}
              <div className="flex flex-col gap-1">
                <Label htmlFor="fee-reference">Reference/Notes</Label>
                <Input
                  id="fee-reference"
                  value={feeForm.reference}
                  onChange={e => setFeeForm(f => ({ ...f, reference: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1">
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
            </div>
            {feeError && <div className="text-destructive text-sm">{feeError}</div>}
            <Button type="submit" disabled={feeSubmitting} className="w-full">{feeSubmitting ? 'Saving...' : 'Add Payment'}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Card className="bg-card p-6 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Filter by Grade</label>
            <div className="flex gap-2 flex-wrap">
              {[...new Set(students.map(s => s.grade_level).filter(Boolean))].map((grade) => (
                <Button
                  key={grade}
                  onClick={() => setSelectedGrade(grade as string)}
                  variant={selectedGrade === grade ? 'default' : 'outline'}
                  className={
                    selectedGrade === grade
                      ? 'bg-primary text-primary-foreground'
                      : 'border-border hover:border-primary'
                  }
                >
                  {grade}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Search Student</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or ID..."
                className="pl-10 bg-secondary border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">Student</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">ID</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">Type</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Term 1</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Term 2</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Term 3</th>
                <th className="text-right py-3 px-4 font-semibold text-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const totalBalance = student.term1.balance + student.term2.balance + student.term3.balance;
                return (
                  <tr key={student.id} className="border-b border-border hover:bg-secondary transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-foreground">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.parent}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{student.admission_number}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        student.is_boarder ? 'bg-primary/10 text-primary' : 
                        !student.is_boarder ? 'bg-blue-100 text-blue-700' :
                        ''
                      }`}>
                        {student.is_boarder ? BOARDER_LABEL : DAY_LABEL}
                        {student.is_sponsored ? ` · ${SPONSORED_LABEL}` : ''}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-sm font-medium text-foreground">Kshs {student.term1.paid.toLocaleString()}</div>
                      <div className={`text-xs ${student.term1.balance > 0 ? 'text-amber-700' : 'text-green-700'}`}>
                        Bal: Kshs {student.term1.balance.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-sm font-medium text-foreground">Kshs {student.term2.paid.toLocaleString()}</div>
                      <div className={`text-xs ${student.term2.balance > 0 ? 'text-amber-700' : 'text-green-700'}`}>
                        Bal: Kshs {student.term2.balance.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-sm font-medium text-foreground">Kshs {student.term3.paid.toLocaleString()}</div>
                      <div className={`text-xs ${student.term3.balance > 0 ? 'text-amber-700' : 'text-green-700'}`}>
                        Bal: Kshs {student.term3.balance.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          router.push(`/student-fees?studentId=${student.id}`, { shallow: true });
                        }}
                        className="text-primary hover:bg-primary/10"
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Student details modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card p-6 border border-border rounded-lg w-full max-w-lg relative">
            <button
              onClick={() => {
                router.push('/student-fees', { shallow: true });
              }}
              className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
              aria-label="Close"
            >
              ✕
            </button>
            <h4 className="text-lg font-semibold text-foreground mb-4">
              Detailed Receipt - {selectedStudent.name}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Student ID:</span> {selectedStudent.studentId}
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Parent/Guardian:</span> {selectedStudent.parent}
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Phone:</span> {selectedStudent.phone}
                </p>
              </div>
              <div className="space-y-3 border-l border-border pl-6">
                {['term1', 'term2', 'term3'].map((term, idx) => {
                  const termData = selectedStudent[term as keyof typeof selectedStudent];
                  return (
                    <div key={term} className="space-y-1">
                      <p className="font-semibold text-foreground">Term {idx + 1}</p>
                      <p className="text-sm text-muted-foreground">
                        Payable: Kshs {(termData as any).payable.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Paid: Kshs {(termData as any).paid.toLocaleString()}
                      </p>
                      <p className={`text-sm font-medium ${(termData as any).balance > 0 ? 'text-amber-700' : 'text-green-700'}`}>
                        Balance: Kshs {(termData as any).balance.toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
