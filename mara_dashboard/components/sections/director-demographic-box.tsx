"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

export function DemographicBox({ termId }: { termId: string | null }) {
  const [data, setData] = useState<{ total: number; boarders: number; dayScholars: number; sponsored: number } | null>(null);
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
        const res = await apiFetch(`/dashboard/demographics/?${params.toString()}`);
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
      <h2 className="text-lg font-semibold mb-2">Demographics</h2>
      {loading ? (
        <div>Loading…</div>
      ) : error ? (
        <div className="text-destructive">{error}</div>
      ) : data ? (
        <ul className="space-y-1">
          <li>Total Students: <b>{data.total}</b></li>
          <li>Boarders: <b>{data.boarders}</b></li>
          <li>Day Scholars: <b>{data.dayScholars}</b></li>
          <li>Sponsored: <b>{data.sponsored}</b></li>
        </ul>
      ) : null}
    </Card>
  );
}
