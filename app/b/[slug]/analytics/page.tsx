"use client";

import Analytics from "@/app/analytics/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantAnalytics({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <TenantGate slug={params.slug} requiredFeature="analytics">
      <Analytics />
    </TenantGate>
  );
}
