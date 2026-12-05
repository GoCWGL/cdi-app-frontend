import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";

export type Kpi = {
  label: string;
  value: string;
  delta: string;
  sub: string;
  icon: IconName;
  tone: Tone;
};

export type RevenuePoint = { month: string; amount: number };

export type PipelineStageSummary = {
  name: string;
  count: number;
  value: number;
  isWon?: boolean;
};

export type SessionType = "Video" | "Call" | "In person";

export type UpcomingSession = {
  id: string;
  time: string;
  day: string;
  title: string;
  who: string;
  type: SessionType;
};

export type TaskPriority = "High" | "Medium" | "Low";

export type DashboardTask = {
  id: string;
  title: string;
  relatedTo: string;
  due: string;
  dueState: "overdue" | "today" | "upcoming" | "none";
  priority: TaskPriority;
  status: "To do" | "In progress" | "Waiting" | "Done";
  done: boolean;
};

export type ActivityEvent = {
  id: string;
  who: string;
  what: string;
  when: string;
  tone: Tone;
};

export type QuickAction = { label: string; icon: IconName };

export type DashboardData = {
  dateLabel: string;
  /** Live figures computed from the other pages; no date range. */
  kpis: Kpi[];
  revenue: RevenuePoint[];
  revenueSummary: { total: string; change: string; subtitle: string };
  pipeline: { name: string; openDeals: number; stages: PipelineStageSummary[]; conversion: string };
  sessions: UpcomingSession[];
  tasks: DashboardTask[];
  activity: ActivityEvent[];
  quickActions: QuickAction[];
};
