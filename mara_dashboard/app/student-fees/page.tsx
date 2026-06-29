"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { StudentDiscounts } from '@/components/sections/student-discounts';
import { AppShell } from '@/components/layout/app-shell';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { toast } from "sonner";

export default function StudentFeeDetailsPage() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <StudentFeeDetailsPageContent />
    </Suspense>
  );
}

function StudentFeeDetailsPageContent() {
  const params = useSearchParams();
  const studentId = params.get("studentId");
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [discountOpen, setDiscountOpen] = useState(false);

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    apiFetch(`/students/${studentId}/fees/`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error?.message || "Failed to load");
        setStudent(data.data);
      })
      .catch(() => {
        setError("An error occurred while loading student fees.");
        toast.error("Could not load student fees. Please try again later.");
      })
      .finally(() => setLoading(false));
  }, [studentId]);

  if (!studentId) return <div>No student selected.</div>;
  if (loading) return <div>Loading…</div>;
  if (error) return null;
  // <div className="text-destructive">{error}</div>;

  return (
    <AppShell>
      <Card className="w-full mt-8">
        <CardHeader>
          <CardTitle>Student Fee Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2 font-semibold">
            {student.first_name} {student.last_name} ({student.admission_number})
          </div>
          <Button className="mb-4" onClick={() => setDiscountOpen(true)}>
            Give Discount
          </Button>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Term</TableHead>
                <TableHead>Academic Year</TableHead>
                <TableHead>Total Payable (KES)</TableHead>
                <TableHead>Total Paid (KES)</TableHead>
                <TableHead>Balance (KES)</TableHead>
                <TableHead>Discount (KES)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {student.financial_by_term?.map((term: any) => (
                <TableRow key={term.term_id}>
                  <TableCell>{term.term_name}</TableCell>
                  <TableCell>{term.academic_year}</TableCell>
                  <TableCell>{term.total_payable_kes}</TableCell>
                  <TableCell>{term.total_paid_kes}</TableCell>
                  <TableCell>{term.balance_kes}</TableCell>
                  <TableCell>{term.discount_kes ?? 0 }</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Dialog open={discountOpen} onOpenChange={setDiscountOpen}>
            <DialogContent className="max-w-md">
              <StudentDiscounts studentId={studentId} />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </AppShell>
  );
}