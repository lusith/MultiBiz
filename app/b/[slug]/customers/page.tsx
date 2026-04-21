"use client";

import Customers from "@/app/customers/page";
import { TenantGate } from "@/components/tenant-gate";

export default function TenantCustomers({
  params,
}: {
  params: { slug: string };
}) {
  return (
    <TenantGate slug={params.slug} requiredFeature="customers">
      <Customers />
    </TenantGate>
  );
}
