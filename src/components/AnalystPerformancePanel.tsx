import { BrainCircuit, ClipboardCheck } from "lucide-react";
import type { AnalystPerformance, AnalystRating, AnalystType } from "../types";
import { formatPercent } from "../utils/format";

interface AnalystPerformancePanelProps {
  performance: AnalystPerformance[];
}

const analystLabels: Record<AnalystType, string> = {
  macro: "宏观研究员",
  equity: "权益研究员",
  fixedIncome: "固收研究员",
  risk: "风险研究员",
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

const accuracyText = (analyst: AnalystPerformance, value: number) =>
  analyst.totalReports >= 3 ? formatPercent(value) : "N/A";

export function AnalystPerformancePanel({ performance }: AnalystPerformancePanelProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-violet-300" />
          <h2 className="text-lg font-semibold text-white">研究员表现分层</h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          <ClipboardCheck className="h-4 w-4" />
          按历史回测统计
        </span>
      </div>

      {performance.length === 0 ? (
        <p className="mt-5 rounded-lg border border-neutral-800 bg-black/20 p-4 text-sm text-neutral-400">
          暂无研究员表现数据，完成一个交易日后将开始统计研究员评级。
        </p>
      ) : (
        <div className="mt-5 grid gap-3 xl:grid-cols-2">
          {performance.map((analyst) => (
          <article key={analyst.analystType} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-white">{analystLabels[analyst.analystType]}</p>
                <p className="mt-1 text-sm text-neutral-500">{analyst.totalReports} 份已回测报告</p>
              </div>
              <span className={`rounded-lg border px-3 py-1 text-sm font-medium ${ratingClasses[analyst.rating]}`}>
                {ratingLabels[analyst.rating]}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                <p className="text-neutral-500">整体</p>
                <p className="mt-1 font-mono text-base text-white">
                  {accuracyText(analyst, analyst.overallAccuracy)}
                </p>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                <p className="text-neutral-500">股票</p>
                <p className="mt-1 font-mono text-base text-white">
                  {accuracyText(analyst, analyst.equityAccuracy)}
                </p>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                <p className="text-neutral-500">债券</p>
                <p className="mt-1 font-mono text-base text-white">
                  {accuracyText(analyst, analyst.bondAccuracy)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-neutral-300">{analyst.summary}</p>
          </article>
          ))}
        </div>
      )}
    </section>
  );
}
