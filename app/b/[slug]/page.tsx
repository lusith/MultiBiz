import { redirect } from "next/navigation";

export default function TenantHome({ params }: { params: { slug: string } }) {
  redirect(`/b/${params.slug}/dashboard`);
}
