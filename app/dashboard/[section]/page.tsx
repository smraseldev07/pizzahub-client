import { notFound } from "next/navigation";
import { DashboardShell, type Section } from "@/components/dashboard-shell";

const SECTIONS: Section[] = [
  "my-orders",
  "profile",
  "settings",
  "my-products",
  "add-product",
  "incoming-orders",
  "premium",
  "users",
  "vendors",
  "customers",
  "approvals",
  "all-products",
  "all-orders",
  "payments",
];

export default async function DashboardSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!SECTIONS.includes(section as Section)) {
    notFound();
  }
  return <DashboardShell section={section as Section} />;
}
