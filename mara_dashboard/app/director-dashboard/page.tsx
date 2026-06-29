"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { TermSelector } from "@/components/sections/term-selector";
import { DemographicBox } from "@/components/sections/director-demographic-box";
import { FinancialBox } from "@/components/sections/director-financial-box";
import { OperationsBox } from "@/components/sections/director-operations-box";
import { AnnualSummary } from "@/components/sections/director-annual-summary";

export default function DirectorDashboardPage() {
  const [termId, setTermId] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Director’s Intelligence Suite</h1>
          <TermSelector value={termId} onChange={setTermId} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DemographicBox termId={termId} />
          <FinancialBox termId={termId} />
          <OperationsBox termId={termId} />
        </div>
        <Card className="mt-8">
          <AnnualSummary year={year} onYearChange={setYear} />
        </Card>
      </div>
    </AppShell>
  );
}
