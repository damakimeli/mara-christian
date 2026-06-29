"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
  // Export handler
  async function handleExport(type: 'pdf' | 'xlsx') {
    if (!schoolId) return;
    const url = `/api/v1/exports/expenses/expenses_${schoolId}.${type}`;
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to download');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = window.URL.createObjectURL(blob);
    a.download = `expenses.${type}`;
    a.click();
  }
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface ExpenseTableProps {
  schoolId: string | null;
}

type Expense = {
  id: number;
  category: string;
  amount_kes: string;
  description: string;
  evidence_url: string | null;
  evidence: string | null;
  expense_date: string;
  created_at: string;
  updated_at: string;
  school: number;
  recorded_by: number;
};

export function ExpenseTable({ schoolId }: ExpenseTableProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const q = schoolId ? `?school=${encodeURIComponent(schoolId)}` : "";
        const res = await apiFetch(`/expenses/${q}`);
        const json = await res.json();
        if (!json.success) throw new Error(json.error?.message || "Failed");
        setExpenses(json.data);
      } catch (e) {
        if (!c) setError(e instanceof Error ? e.message : "Error");
      } finally {
        if (!c) setLoading(false);
      }
    }
    load();
    return () => {
      c = true;
    };
  }, [schoolId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading expenses…
      </div>
    );
  }

  if (error) {
    return <Card className="p-6 text-destructive">Expenses: {error}</Card>;
  }

  return (
    <Card className="overflow-x-auto">
      {/* <div className="flex gap-2 justify-end p-2">
        <button type="button" className="border rounded p-2 flex items-center gap-1" onClick={() => handleExport('pdf')} title="Export as PDF">
          <Download className="h-4 w-4" /> PDF
        </button>
        <button type="button" className="border rounded p-2 flex items-center gap-1" onClick={() => handleExport('xlsx')} title="Export as Excel">
          <Download className="h-4 w-4" /> Excel
        </button>
      </div> */}
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="px-4 py-2 text-left">Description</th>
            <th className="px-4 py-2 text-left">Category</th>
            <th className="px-4 py-2 text-right">Amount</th>
            <th className="px-4 py-2 text-left">Attachment</th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td colSpan={4} className="text-center py-4 text-muted-foreground">
                No expenses found.
              </td>
            </tr>
          ) : (
            expenses.map((exp) => (
              <tr key={exp.id} className="border-b last:border-0">
                <td className="px-4 py-2">{exp.description}</td>
                <td className="px-4 py-2 capitalize">{exp.category.replace(/_/g, " ")}</td>
                <td className="px-4 py-2 text-right">{formatCurrency(Number.parseFloat(exp.amount_kes) || 0)}</td>
                <td className="px-4 py-2">
                  {exp.evidence_url ? (
                    <a href={exp.evidence_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Card>
  );
}
