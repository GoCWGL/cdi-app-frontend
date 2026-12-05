import { getClients } from "@/features/clients/api/get-clients";
import { getContactsIfAllowed } from "@/features/contacts/api/get-contacts";
import { getInvoices, getPaidByClient, getPayments } from "@/features/finance/api/get-finance";
import { getMyTasks } from "@/features/operations/api/get-operations";
import { getPipeline } from "@/features/pipeline/api/get-pipeline";
import { today } from "@/lib/time/today";
import { formatCurrency } from "@/utils/format/currency";
import type { DashboardData, DashboardTask, Kpi } from "../types";
import { dashboardDefaults } from "./defaults";

// TODO(api): replace with apiRequest<DashboardData>("/dashboard") via lib/api.
// Until then every figure is computed from the same data the other pages show,
// so the dashboard always agrees with Clients, Client Progress, Contacts,
// Invoices, Payments and Pipeline.

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export async function getDashboard(): Promise<DashboardData> {
  const [clients, paidByClient, invoices, payments, contacts, pipeline, myTasks] = await Promise.all([
    getClients(),
    getPaidByClient(),
    getInvoices(),
    getPayments(),
    getContactsIfAllowed(),
    getPipeline(),
    getMyTasks(),
  ]);
  const now = await today();

  // Clients page
  const active = clients.filter((c) => c.status === "Active").length;
  const onboarding = clients.filter((c) => c.status === "Onboarding").length;
  const inactive = clients.filter((c) => c.status === "Inactive").length;
  const paying = clients.filter((c) => (paidByClient.get(c.id)?.paid ?? 0) > 0).length;

  // Clients page and Client Progress share each client's lead total (all months).
  const leads = clients.reduce((sum, c) => sum + c.totalLeads, 0);

  // Payments page
  const succeeded = payments.payments.filter((p) => p.status === "Succeeded");
  const collected = succeeded.reduce((sum, p) => sum + p.amount, 0);
  const pending = payments.payments.filter((p) => p.status === "Pending").reduce((sum, p) => sum + p.amount, 0);

  // Invoices page
  const open = invoices.invoices.filter((i) => i.status === "Sent" || i.status === "Overdue");
  const outstanding = open.reduce((sum, i) => sum + i.amount, 0);
  const overdue = open.filter((i) => i.status === "Overdue").length;

  // Contacts page
  const contactLeads = contacts?.views.find((v) => v.lifecycle === "Lead")?.count ?? "0";

  const kpis: Kpi[] = [
    { label: "Active clients", value: String(active), delta: `of ${clients.length}`, sub: inactive ? `${onboarding} onboarding · ${inactive} inactive` : `${onboarding} onboarding`, icon: "briefcase", tone: "success" },
    { label: "Paying clients", value: String(paying), delta: `of ${clients.length}`, sub: "with a successful payment", icon: "checkCircle", tone: "teal" },
    {
      label: "Total leads",
      value: String(leads),
      delta: "all time",
      sub: "across all practices",
      icon: "target",
      tone: "info",
    },
    { label: "Total contacts", value: contacts?.total ?? "—", delta: `${contactLeads} leads`, sub: "in Contacts", icon: "userPlus", tone: "violet" },
    {
      label: "Total paid",
      value: formatCurrency(collected),
      delta: plural(succeeded.length, "payment"),
      sub: pending ? `${formatCurrency(pending)} pending` : "nothing pending",
      icon: "dollar",
      tone: "primary",
    },
    {
      label: "Outstanding",
      value: formatCurrency(outstanding),
      delta: plural(open.length, "invoice"),
      sub: overdue ? `${overdue} overdue` : "none overdue",
      icon: "receipt",
      tone: "warning",
    },
  ];

  // Payments page's monthly collected chart
  const revenue = payments.monthly.map((m) => ({ month: m.label, amount: m.value }));
  const last = revenue.at(-1);
  const prev = revenue.at(-2);
  const change = last && prev && prev.amount ? Math.round(((last.amount - prev.amount) / prev.amount) * 1000) / 10 : null;

  // Pipeline page
  const won = new Set(pipeline.stages.filter((s) => s.isWon).map((s) => s.id));
  const stages = pipeline.stages.map((stage) => {
    const deals = pipeline.deals.filter((d) => d.stageId === stage.id);
    return { name: stage.name, count: deals.length, value: deals.reduce((sum, d) => sum + d.value, 0), isWon: stage.isWon };
  });

  // Tasks assigned to the signed-in admin: open ones first (overdue, then today, then the rest), then done ones.
  const urgency = { overdue: 0, today: 1, upcoming: 2, none: 3 } as const;
  const tasks: DashboardTask[] = [...myTasks]
    .sort((a, b) => Number(a.status === "Done") - Number(b.status === "Done") || urgency[a.dueState] - urgency[b.dueState])
    .slice(0, 6)
    .map((t) => ({
      id: t.id,
      title: t.title,
      relatedTo: t.relatedTo,
      due: t.status === "Done" ? "Completed" : t.dueState === "overdue" ? `Overdue · ${t.due}` : t.dueState === "today" ? "Due today" : t.due,
      dueState: t.status === "Done" ? "none" : t.dueState,
      priority: t.priority,
      status: t.status,
      done: t.status === "Done",
    }));

  return {
    ...dashboardDefaults,
    tasks,
    dateLabel: now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
    kpis,
    revenue,
    revenueSummary: {
      total: formatCurrency(last?.amount ?? 0),
      change: change === null || !prev ? "" : `${change >= 0 ? "+" : ""}${change}% vs ${prev.month}`,
      subtitle: `Collected payments, last ${revenue.length} months`,
    },
    pipeline: {
      name: pipeline.name,
      openDeals: pipeline.deals.filter((d) => !won.has(d.stageId)).length,
      conversion: pipeline.summary.winRate,
      stages,
    },
  };
}
