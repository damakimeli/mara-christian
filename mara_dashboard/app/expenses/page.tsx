"use client";

import { useApp } from '@/lib/context';


import ExpenseAddForm from '@/components/sections/expense-add-form';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ExpenseTableWithFilters } from '@/components/sections/expense-table-with-filters';


export default function ExpensesPage() {
  const { schoolId } = useApp();
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Expenses</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="default">Add Expense</Button>
          </DialogTrigger>
          <DialogContent showCloseButton>
            <ExpenseAddForm schoolId={schoolId ?? null} />
          </DialogContent>
        </Dialog>
      </div>
      <ExpenseTableWithFilters schoolId={schoolId ?? null} />
    </div>
  );
}
