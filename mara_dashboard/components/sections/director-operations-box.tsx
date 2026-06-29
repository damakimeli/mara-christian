"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

export function OperationsBox({ termId }: { termId: string | null }) {
  const [data, setData] = useState<{ expenses: number; netProfit: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (termId) params.append("term", termId);
        const res = await apiFetch(`/dashboard/operations/?${params.toString()}`);
        const json = await res.json();
        if (!json.success) throw new Error(json.error?.message || "Failed");
        setData(json.data);
      } catch (e) {
        if (!c) setError(e instanceof Error ? e.message : "Error");
      } finally {
        if (!c) setLoading(false);
      }
    }
    load();
    return () => { c = true; };
  }, [termId]);

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-2">Operations</h2>
      {loading ? (
        <div>Loading…</div>
      ) : error ? (
        <div className="text-destructive">{error}</div>
      ) : data ? (
        <ul className="space-y-1">
          <li>Total Expenses: <b>{formatCurrency(data.expenses)}</b></li>
          <li>Net Profit: <b>{formatCurrency(data.netProfit)}</b></li>
        </ul>
      ) : null}
    </Card>
  );
}
