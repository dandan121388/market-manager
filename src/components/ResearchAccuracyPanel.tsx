import { CheckCircle2, ClipboardList, XCircle } from "lucide-react";
import type { AnalystType, ResearchAccuracyRecord } from "../types";
import { formatPercent } from "../utils/format";
import { getResearchAccuracyStats } from "../utils/game";

interface ResearchAccuracyPanelProps {
  records: ResearchAccuracyRecord[];
}

const analystLabels: Record<AnalystType, string> = {
  macro: "宏观",
  equity: "权益",
  fixedIncome: "固收",
  risk: "风险",
};

function ResultPill({ correct }: { correct: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
        correct
          ? "border-emerald-700/70 bg-emerald-950/30 text-emerald-200"
          : "border-rose-700/70 bg-rose-950/30 text-rose-200"
      }`}
    >
      {correct ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      {correct ? "正确" : "偏离"}
    </span>
  );
}

export function ResearchAccuracyPanel({ records }: ResearchAccuracyPanelProps) {
  const stats = getResearchAccuracyStats(records);

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-sky-300" />
          <h2 className="text-lg font-semibold text-white">研究员回测</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {stats.total} 次评估
        </span>
      </div>

      {stats.total === 0 ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">
          暂无回测数据，完成一个交易日后将开始统计研究员判断准确性。
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">整体命中率</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {formatPercent(stats.overallAccuracy)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">股票命中率</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {formatPercent(stats.equityAccuracy)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">债券命中率</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {formatPercent(stats.bondAccuracy)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">最近一次</p>
              <p className={`mt-2 font-semibold ${stats.latest?.overallCorrect ? "text-emerald-300" : "text-rose-300"}`}>
                {stats.latest?.overallCorrect ? "整体命中" : "整体未命中"}
              </p>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-[680px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.16em] text-neutral-500">
                  <th className="px-3 py-2">Day</th>
                  <th className="px-3 py-2">Analyst</th>
                  <th className="px-3 py-2">Equity</th>
                  <th className="px-3 py-2">Bond</th>
                  <th className="px-3 py-2">Overall</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((record) => (
                  <tr key={`${record.day}-${record.reportId}`} className="bg-black/20 text-neutral-300">
                    <td className="rounded-l-lg px-3 py-3 font-mono">D{record.day}</td>
                    <td className="px-3 py-3">{analystLabels[record.analystType]}</td>
                    <td className="px-3 py-3">
                      <ResultPill correct={record.equityCorrect} />
                    </td>
                    <td className="px-3 py-3">
                      <ResultPill correct={record.bondCorrect} />
                    </td>
                    <td className="rounded-r-lg px-3 py-3">
                      <ResultPill correct={record.overallCorrect} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
