import type { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: string;
  detail?: string;
  icon: ReactNode;
  tone?: "neutral" | "positive" | "negative" | "warning";
}

const toneClasses = {
  neutral: "border-neutral-800 bg-neutral-900/80 text-neutral-300",
  positive: "border-emerald-900/70 bg-emerald-950/30 text-emerald-200",
  negative: "border-rose-900/70 bg-rose-950/30 text-rose-200",
  warning: "border-amber-900/70 bg-amber-950/30 text-amber-200",
};

export function MetricCard({ title, value, detail, icon, tone = "neutral" }: MetricCardProps) {
  return (
    <section className={`rounded-lg border p-4 shadow-terminal ${toneClasses[tone]}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">{title}</p>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <p className="font-mono text-2xl font-semibold text-white sm:text-3xl">{value}</p>
        {detail ? <p className="mt-1 text-sm text-neutral-400">{detail}</p> : null}
      </div>
    </section>
  );
}
