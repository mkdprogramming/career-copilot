import Dashboard from "../../../components/Dashboard";

const views = ["upload", "suggestions", "audit", "matches", "top-profiles", "job-match", "hr-studio"] as const;
type View = (typeof views)[number];

export default async function DashboardPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  const initialView: View = (views as readonly string[]).includes(view) ? (view as View) : "upload";
  return <Dashboard initialView={initialView} />;
}
