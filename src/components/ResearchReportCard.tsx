import { BarChart3, BrainCircuit, ShieldCheck } from "lucide-react";
import type { AccuracyTag, AnalystPerformance, AnalystRating, AnalystType, MarketView, ResearchReport } from "../types";

interface ResearchReportCardProps {
  report: ResearchReport;
  analystPerformance?: AnalystPerformance;
}

const analystLabels: Record<AnalystType, string> = {
  macro: "宏观研究员",
  equity: "权益研究员",
  fixedIncome: "固收研究员",
  risk: "风险研究员",
};

const viewLabels: Record<MarketView, string> = {
  bullish: "看多",
  neutral: "中性",
  bearish: "看空",
};

const viewClasses: Record<MarketView, string> = {
  bullish: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  neutral: "border-neutral-700 bg-neutral-950/30 text-neutral-200",
  bearish: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

const accuracyLabels: Record<AccuracyTag, string> = {
  high: "高可靠性",
  medium: "中等可靠性",
  low: "低可靠性",
};

const accuracyClasses: Record<AccuracyTag, string> = {
  high: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  medium: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  low: "border-neutral-700 bg-black/20 text-neutral-300",
};

const ratingLabels: Record<AnalystRating, string> = {
  elite: "顶级研究员",
  reliable: "可靠研究员",
  average: "普通研究员",
  unreliable: "低可信研究员",
  unknown: "样本不足",
};

const ratingClasses: Record<AnalystRating, string> = {
  elite: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  reliable: "border-teal-700/70 bg-teal-950/30 text-teal-200",
  average: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  unreliable: "border-rose-700/70 bg-rose-950/30 text-rose-200",
  unknown: "border-neutral-700 bg-black/20 text-neutral-300",
};

export function ResearchReportCard({ report, analystPerformance }: ResearchReportCardProps) {
  const currentRating = analystPerformance?.rating ?? "unknown";

  return (
    <section className="rounded-lg border border-sky-900/70 bg-sky-950/15 p-5 shadow-terminal">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-sky-200">
            <BrainCircuit className="h-4 w-4" />
            <span>研究员报告</span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">{report.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">{report.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg border border-sky-800/80 bg-sky-950/40 px-3 py-2 text-sm font-medium text-sky-100">
            {analystLabels[report.analystType]}
          </span>
          <span className={`rounded-lg border px-3 py-2 text-sm font-medium ${accuracyClasses[report.accuracyTag]}`}>
            {accuracyLabels[report.accuracyTag]}
          </span>
          <span className={`rounded-lg border px-3 py-2 text-sm font-medium ${ratingClasses[currentRating]}`}>
            当前研究员评级：{ratingLabels[currentRating]}
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <BarChart3 className="h-4 w-4 text-emerald-300" />
            <span>股票观点</span>
          </div>
          <p className={`mt-3 inline-flex rounded-lg border px-3 py-1 font-medium ${viewClasses[report.equityView]}`}>
            {viewLabels[report.equityView]}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            <span>债券观点</span>
          </div>
          <p className={`mt-3 inline-flex rounded-lg border px-3 py-1 font-medium ${viewClasses[report.bondView]}`}>
            {viewLabels[report.bondView]}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">研究员信心</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{report.confidence}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-800">
            <div className="h-full bg-sky-300" style={{ width: `${report.confidence}%` }} />
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-neutral-500">研究员观点将在交易日结束后进行回测。</p>
    </section>
  );
}
