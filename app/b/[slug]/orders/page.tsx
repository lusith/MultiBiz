"use client";

import Orders from "@/app/orders/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantOrders({ params }: { params: { slug: string } }) {
  return (
    <TenantGate slug={params.slug} requiredFeature="orders">
      <Orders />
    </TenantGate>
  );
}
