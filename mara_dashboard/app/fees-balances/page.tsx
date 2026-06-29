"use client";


import { useApp } from '@/lib/context';
import { FinancialSummary } from '@/components/sections/financial-summary';
import { StudentFeesUpdated } from '@/components/sections/student-fees-updated';
import { Card } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

export default function FeesBalancesPage() {
  const { schoolId } = useApp();
  const router = useRouter();
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold mb-4">Fees & Balances</h1>
      <FinancialSummary schoolId={schoolId ?? null} />
      <Card className="p-4">
        <StudentFeesUpdated
          schoolId={schoolId ?? null}
          onStudentClick={(studentId) => {
            router.push(`/student-fees?studentId=${studentId}`);
          }}
        />
      </Card>
    </div>
  );
}
