"use client";

import { AppShell } from "@/components/layout/app-shell";
import { FeeStructureManager } from "@/components/sections/fee-structure-manager";

export default function FeeStructuresPage() {
  // TODO: Replace with real schoolId from session/user context
  const schoolId = "1";
  return (
    <AppShell>
      <div className="w-full mx-auto py-8">
        <h1 className="text-2xl font-bold mb-6">Fee Structures Management</h1>
        <FeeStructureManager schoolId={schoolId} />
      </div>
    </AppShell>
  );
}
