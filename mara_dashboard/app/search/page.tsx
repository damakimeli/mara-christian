"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [query, setQuery] = useState(q);

  useEffect(() => {
    setQuery(q);
  }, [q]);

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-4">Search Results</h1>
      <form
        onSubmit={e => {
          e.preventDefault();
          window.location.href = `/search?q=${encodeURIComponent(query)}`;
        }}
        className="mb-6 flex gap-2"
      >
        <Input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search..."
          className="h-9 px-3 text-sm"
        />
        <button type="submit" className="px-4 py-2 bg-primary text-white rounded">Search</button>
      </form>
      <Card className="p-6 text-center text-muted-foreground">
        No search integration yet.<br />
        You searched for: <span className="font-semibold">{q}</span>
      </Card>
    </div>
  );
}