// Server component: enforce auth at the edge before rendering anything.
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return <DashboardClient initialEmail={session.email} />;
}
