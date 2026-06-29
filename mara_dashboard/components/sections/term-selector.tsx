"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export function TermSelector({ value, onChange }: { value: string | null, onChange: (v: string | null) => void }) {
  const [terms, setTerms] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      try {
        const res = await apiFetch("/terms/");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setTerms(json.data.map((t: any) => ({ id: String(t.id), name: t.name })));
        }
      } finally {
        if (!c) setLoading(false);
      }
    }
    load();
    return () => { c = true; };
  }, []);

  return (
    <select
      className="border rounded p-2 min-w-[160px]"
      value={value ?? ''}
      onChange={e => onChange(e.target.value || null)}
      disabled={loading}
    >
      <option value="">All Terms</option>
      {terms.map(term => (
        <option key={term.id} value={term.id}>{term.name}</option>
      ))}
    </select>
  );
}
