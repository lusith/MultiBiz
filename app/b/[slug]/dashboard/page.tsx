"use client";

import Dashboard from "@/app/dashboard/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantDashboard({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <TenantGate slug={params.slug} requiredFeature="dashboard">
      <Dashboard />
    </TenantGate>
  );
}
