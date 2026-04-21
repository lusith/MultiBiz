"use client";

import Inventory from "@/app/inventory/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantInventory({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <TenantGate slug={params.slug} requiredFeature="inventory">
      <Inventory />
    </TenantGate>
  );
}
