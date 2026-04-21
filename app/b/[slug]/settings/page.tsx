"use client";

import Settings from "@/app/settings/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantSettings({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <TenantGate slug={params.slug} requiredFeature="settings">
      <Settings />
    </TenantGate>
  );
}
