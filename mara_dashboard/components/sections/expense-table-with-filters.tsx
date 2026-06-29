"use client";

import { useEffect, useState, useMemo } from "react";
import { Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { Input } from "@/components/ui/input";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface ExpenseTableWithFiltersProps {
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

export function ExpenseTableWithFilters({ schoolId }: ExpenseTableWithFiltersProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [search, setSearch] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('expenseTableSearch') || "";
    }
    return "";
  });
  const [category, setCategory] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('expenseTableCategory') || "";
    }
    return "";
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== 'undefined') {
      const n = window.localStorage.getItem('expenseTableItemsPerPage');
      return n ? Number(n) : 10;
    }
    return 10;
  });

  // Persist filters/search
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('expenseTableSearch', search);
      window.localStorage.setItem('expenseTableCategory', category);
      window.localStorage.setItem('expenseTableItemsPerPage', String(itemsPerPage));
    }
  }, [search, category, itemsPerPage]);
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

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (schoolId) params.append("school", schoolId);
        if (category) params.append("category", category);
        if (search) params.append("search", search);
        const res = await apiFetch(`/expenses/?${params.toString()}`);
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
  }, [schoolId, category, search]);

  // Reset to first page when filters/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, schoolId]);

  const filteredExpenses = useMemo(() => {
    const q = search.toLowerCase();
    return expenses.filter(exp => {
      const desc = exp.description?.toLowerCase() || "";
      const cat = exp.category?.toLowerCase() || "";
      return (!q || desc.includes(q) || cat.includes(q));
    });
  }, [expenses, search, category]);

  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / itemsPerPage));
  const pageSlice = filteredExpenses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <Card className="p-4">
      <div className="flex flex-col md:flex-row gap-4 mb-4 items-end">
        <div className="flex-1">
          <Input
            placeholder="Search by name or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div>
          <select
            className="border rounded p-2 min-w-[160px] bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="" className="bg-card text-foreground">All Categories</option>
            {EXPENSE_CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value} className="bg-card text-foreground">{cat.label}</option>
            ))}
          </select>
        </div>
        <div>
          <select
            className="border rounded p-2 min-w-[100px] bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={itemsPerPage}
            onChange={e => setItemsPerPage(Number(e.target.value))}
          >
            {[10, 20, 50, 100].map(n => (
              <option key={n} value={n} className="bg-card text-foreground">{n} / page</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button type="button" className="border rounded p-2 flex items-center gap-1" onClick={() => handleExport('pdf')} title="Export as PDF">
            <Download className="h-4 w-4" /> PDF
          </button>
          <button type="button" className="border rounded p-2 flex items-center gap-1" onClick={() => handleExport('xlsx')} title="Export as Excel">
            <Download className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading expenses…
        </div>
      ) : error ? (
        <div className="text-destructive text-center py-8">{error}</div>
      ) : (
            <>
            <div className="mb-2 text-right font-semibold">
              Total Expenses: {formatCurrency(filteredExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount_kes) || 0), 0))}
            </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name/Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead>Attachment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageSlice.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                    No expenses found.
                  </TableCell>
                </TableRow>
              ) : (
                pageSlice.map((exp) => (
                  <TableRow key={exp.id}>
                    <TableCell>
                      <div className="font-medium">{exp.description}</div>
                    </TableCell>
                    <TableCell className="capitalize">{exp.category.replace(/_/g, " ")}</TableCell>
                    <TableCell className="text-right">{formatCurrency(Number.parseFloat(exp.amount_kes) || 0)}</TableCell>
                    <TableCell>
                      {exp.evidence_url ? (
                        <a href={exp.evidence_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <div className="mt-4">
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </>
      )}
    </Card>
  );
}