import { Flag, Sparkles } from "lucide-react";
import type { KeyTurningPoint, KeyTurningPointSeverity } from "../types";

interface KeyTurningPointsPanelProps {
  keyTurningPoints: KeyTurningPoint[];
}

const severityLabels: Record<KeyTurningPointSeverity, string> = {
  positive: "正面事件",
  neutral: "中性事件",
  warning: "风险提示",
  critical: "严重事件",
};

const severityClasses: Record<KeyTurningPointSeverity, string> = {
  positive: "border-emerald-700/70 bg-emerald-950/20 text-emerald-100",
  neutral: "border-neutral-700 bg-neutral-950/50 text-neutral-200",
  warning: "border-amber-700/70 bg-amber-950/20 text-amber-100",
  critical: "border-rose-700/70 bg-rose-950/25 text-rose-100",
};

const badgeClasses: Record<KeyTurningPointSeverity, string> = {
  positive: "border-emerald-600/70 bg-emerald-950/40 text-emerald-200",
  neutral: "border-neutral-600 bg-neutral-950/70 text-neutral-300",
  warning: "border-amber-600/70 bg-amber-950/40 text-amber-200",
  critical: "border-rose-600/70 bg-rose-950/50 text-rose-200",
};

export function KeyTurningPointsPanel({ keyTurningPoints }: KeyTurningPointsPanelProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Flag className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">本赛季关键转折点</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {keyTurningPoints.length} 个事件
        </span>
      </div>

      {keyTurningPoints.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">本赛季未出现明显关键转折点。</p>
      ) : (
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {keyTurningPoints.map((point) => (
            <article key={point.id} className={`rounded-lg border p-4 ${severityClasses[point.severity]}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span className="font-mono text-sm">Day {point.day}</span>
                </div>
                <span className={`rounded-lg border px-2 py-1 text-xs ${badgeClasses[point.severity]}`}>
                  {severityLabels[point.severity]}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-white">{point.title}</h3>
              <p className="mt-2 text-sm leading-6 text-current">{point.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
