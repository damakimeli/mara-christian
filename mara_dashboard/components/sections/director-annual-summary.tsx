"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

export function AnnualSummary({ year, onYearChange }: { year: number | null; onYearChange: (y: number) => void }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (year) params.append("year", String(year));
        const res = await apiFetch(`/dashboard/annual-summary/?${params.toString()}`);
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
  }, [year]);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Annual Summary</h2>
        <input
          type="number"
          min="2000"
          max={new Date().getFullYear()}
          value={year ?? ''}
          onChange={e => onYearChange(Number(e.target.value))}
          className="border rounded p-1 w-24"
          placeholder="Year"
        />
      </div>
      {loading ? (
        <div>Loading…</div>
      ) : error ? (
        <div className="text-destructive">{error}</div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left">Metric</th>
              <th className="text-right">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <td>{row.label}</td>
                <td className="text-right">{typeof row.value === 'number' ? formatCurrency(row.value) : row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
