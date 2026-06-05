import {
  Activity,
  BrainCircuit,
  BriefcaseBusiness,
  LayoutDashboard,
  PieChart,
  ShieldAlert,
} from "lucide-react";

export type AppTabId = "dashboard" | "market" | "portfolio" | "risk" | "research" | "career";

interface AppTabsProps {
  activeTab: AppTabId;
  onChange: (tab: AppTabId) => void;
}

const tabs: Array<{
  id: AppTabId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "market", label: "Market", icon: Activity },
  { id: "portfolio", label: "Portfolio", icon: PieChart },
  { id: "risk", label: "Risk", icon: ShieldAlert },
  { id: "research", label: "Research", icon: BrainCircuit },
  { id: "career", label: "Career", icon: BriefcaseBusiness },
];

export function AppTabs({ activeTab, onChange }: AppTabsProps) {
  return (
    <nav className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-2 shadow-terminal">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
                isActive
                  ? "border-teal-500/80 bg-teal-950/40 text-teal-100"
                  : "border-transparent bg-black/10 text-neutral-400 hover:border-neutral-700 hover:text-white"
              }`}
              type="button"
              onClick={() => onChange(tab.id)}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
