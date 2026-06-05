import { BarChart3, Medal, TrendingDown, TrendingUp } from "lucide-react";
import type { FundManagerGrade, SeasonRecord } from "../types";
import { formatDrawdown, formatMoney, formatPercent } from "../utils/format";
import { calculateCareerAnalytics, calculateFundTypeAnalytics } from "../utils/history";

interface CareerAnalyticsPanelProps {
  records: SeasonRecord[];
}

const endReasonLabels: Record<SeasonRecord["endReason"], string> = {
  completed: "正常完成",
  liquidated: "被迫清盘",
};

const gradeClasses: Record<FundManagerGrade, string> = {
  S: "text-cyan-200",
  A: "text-emerald-200",
  B: "text-teal-200",
  C: "text-amber-200",
  D: "text-orange-200",
  F: "text-rose-200",
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "未知日期";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const SeasonMiniCard = ({
  title,
  record,
  tone,
}: {
  title: string;
  record: SeasonRecord | null;
  tone: "positive" | "negative" | "neutral";
}) => {
  const toneClass =
    tone === "positive"
      ? "border-emerald-800/70 bg-emerald-950/20"
      : tone === "negative"
        ? "border-rose-800/70 bg-rose-950/20"
        : "border-neutral-800 bg-black/20";

  return (
    <div className={`rounded-lg border p-4 ${toneClass}`}>
      <p className="text-sm text-neutral-400">{title}</p>
      {!record ? (
        <p className="mt-3 text-sm text-neutral-500">暂无记录</p>
      ) : (
        <>
          <div className="mt-3 flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-white">{record.fundTypeName}</p>
              <p className="mt-1 text-xs text-neutral-500">
                {formatDate(record.createdAt)} / {endReasonLabels[record.endReason]}
              </p>
            </div>
            <p className={`text-2xl font-semibold ${gradeClasses[record.managerGrade]}`}>
              {record.managerGrade}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
            <div>
              <p className="text-xs text-neutral-500">收益率</p>
              <p className={record.cumulativeReturn >= 0 ? "font-mono text-emerald-200" : "font-mono text-rose-200"}>
                {formatPercent(record.cumulativeReturn, { signed: true })}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">回撤</p>
              <p className="font-mono text-amber-200">{formatDrawdown(record.maxDrawdown)}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">评分</p>
              <p className="font-mono text-white">{record.managerScore}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export function CareerAnalyticsPanel({ records }: CareerAnalyticsPanelProps) {
  const analytics = calculateCareerAnalytics(records);
  const fundTypeAnalytics = calculateFundTypeAnalytics(records);
  const gradeEntries = Object.entries(analytics.gradeDistribution) as Array<[FundManagerGrade, number]>;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-cyan-300" />
          <h2 className="text-lg font-semibold text-white">Season Comparison Analytics</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {analytics.totalSeasons} 个历史赛季
        </span>
      </div>

      {records.length === 0 ? (
        <p className="mt-5 rounded-lg border border-neutral-800 bg-black/20 p-4 text-sm text-neutral-300">
          暂无赛季对比数据。完成一个赛季后，将自动生成长期表现分析。
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">历史赛季数</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">{analytics.totalSeasons}</p>
              <p className="mt-1 text-xs text-neutral-500">
                完成 {analytics.completedSeasons} / 清盘 {analytics.liquidatedSeasons}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">清盘率</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-rose-200">
                {formatPercent(analytics.liquidationRate)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">平均经理评分</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {analytics.averageManagerScore.toFixed(1)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                最佳 {analytics.bestManagerScore} / 最低 {analytics.worstManagerScore}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">平均收益率</p>
              <p className={analytics.averageReturn >= 0 ? "mt-2 font-mono text-2xl font-semibold text-emerald-200" : "mt-2 font-mono text-2xl font-semibold text-rose-200"}>
                {formatPercent(analytics.averageReturn, { signed: true })}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">平均最大回撤</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-amber-200">
                {formatDrawdown(analytics.averageMaxDrawdown)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">平均投资人信心</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {analytics.averageFinalInvestorConfidence.toFixed(1)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">平均基金规模</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {formatMoney(analytics.averageFinalFundAum)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">常用基金类型</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {analytics.mostPlayedFundType ?? "暂无"}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">最常见策略标签</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {analytics.mostCommonStrategyTag ?? "暂无"}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-4">
            <SeasonMiniCard title="最佳评分赛季" record={analytics.bestSeason} tone="positive" />
            <SeasonMiniCard title="最差评分赛季" record={analytics.worstSeason} tone="negative" />
            <SeasonMiniCard title="最高收益赛季" record={analytics.bestReturnSeason} tone="positive" />
            <SeasonMiniCard title="最低收益赛季" record={analytics.worstReturnSeason} tone="negative" />
          </div>

          <div className="mt-5 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.6fr)]">
            <div className="min-w-0 rounded-lg border border-neutral-800 bg-black/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-neutral-300">基金类型分析</p>
                <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
                  <span>评分最佳：{analytics.bestFundTypeByAverageScore ?? "样本不足"}</span>
                  <span>收益最佳：{analytics.bestFundTypeByAverageReturn ?? "样本不足"}</span>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.16em] text-neutral-500">
                    <tr>
                      <th className="pb-3 font-medium">基金类型</th>
                      <th className="pb-3 font-medium">赛季数</th>
                      <th className="pb-3 font-medium">平均评分</th>
                      <th className="pb-3 font-medium">平均收益</th>
                      <th className="pb-3 font-medium">平均回撤</th>
                      <th className="pb-3 font-medium">平均排名</th>
                      <th className="pb-3 font-medium">清盘次数</th>
                      <th className="pb-3 font-medium">最佳评分</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800">
                    {fundTypeAnalytics.map((item) => (
                      <tr key={item.fundTypeName}>
                        <td className="py-3 font-medium text-white">{item.fundTypeName}</td>
                        <td className="py-3 font-mono text-neutral-200">{item.seasons}</td>
                        <td className="py-3 font-mono text-neutral-200">{item.averageScore.toFixed(1)}</td>
                        <td className={item.averageReturn >= 0 ? "py-3 font-mono text-emerald-200" : "py-3 font-mono text-rose-200"}>
                          {formatPercent(item.averageReturn, { signed: true })}
                        </td>
                        <td className="py-3 font-mono text-amber-200">{formatDrawdown(item.averageMaxDrawdown)}</td>
                        <td className="py-3 font-mono text-neutral-200">#{item.averageRanking.toFixed(1)}</td>
                        <td className="py-3 font-mono text-rose-200">{item.liquidatedSeasons}</td>
                        <td className="py-3 font-mono text-white">{item.bestScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="min-w-0 rounded-lg border border-neutral-800 bg-black/20 p-4">
              <div className="flex items-center gap-2">
                <Medal className="h-4 w-4 text-yellow-200" />
                <p className="text-sm font-medium text-neutral-300">评级分布</p>
              </div>
              <div className="mt-4 space-y-3">
                {gradeEntries.map(([grade, count]) => (
                  <div key={grade}>
                    <div className="flex items-center justify-between text-sm">
                      <span className={`font-semibold ${gradeClasses[grade]}`}>{grade}</span>
                      <span className="font-mono text-neutral-300">{count}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-800">
                      <div
                        className="h-full bg-cyan-300"
                        style={{ width: `${analytics.totalSeasons > 0 ? (count / analytics.totalSeasons) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-lg border border-neutral-800 bg-neutral-950/60 p-3 text-sm text-neutral-300">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-200" />
                  最高收益 {formatPercent(analytics.bestReturn, { signed: true })}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-rose-200" />
                  最低收益 {formatPercent(analytics.worstReturn, { signed: true })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-neutral-800 bg-black/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-neutral-300">策略标签统计</p>
              <span className="rounded-lg border border-rose-700/60 bg-rose-950/20 px-3 py-1 text-sm text-rose-100">
                失败类标签 {analytics.failureTagCount}
              </span>
            </div>
            {analytics.topStrategyTags.length === 0 ? (
              <p className="mt-4 text-sm text-neutral-300">暂无策略标签统计。</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {analytics.topStrategyTags.map((tag, index) => (
                  <div key={tag.title} className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                    <p className="text-sm text-neutral-500">Top {index + 1}</p>
                    <p className="mt-2 font-semibold text-white">{tag.title}</p>
                    <p className="mt-1 font-mono text-lg text-violet-200">{tag.count} 次</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
