import { AlertTriangle, ClipboardList, TrendingDown, TrendingUp, Users } from "lucide-react";
import type { RiskLevel, RiskSource, SeasonEventLog } from "../types";
import { formatDrawdown, formatMoney, formatPercent, formatSignedMoney } from "../utils/format";
import { getSeasonEventLogStats } from "../utils/game";

interface EventLogPanelProps {
  logs: SeasonEventLog[];
  variant?: "live" | "summary";
}

const riskLevelLabels: Record<RiskLevel, string> = {
  low: "低风险",
  medium: "中等风险",
  high: "高风险",
  extreme: "极高风险",
};

const riskSourceLabels: Record<RiskSource, string> = {
  equity: "股票",
  bond: "债券",
  commodity: "商品",
  cash: "现金",
};

const committeeStatusLabels = {
  positive: "表现良好",
  neutral: "收益落后",
  warning: "风险警告",
  critical: "严重压力",
} as const;

const formatConfidenceChange = (value: number) => {
  if (value === 0) {
    return "0";
  }

  return value > 0 ? `+${value}` : `${value}`;
};

const formatRankingMove = (before: number | null, after: number | null) => {
  if (!before || !after) {
    return "暂无";
  }

  return `#${before} -> #${after}`;
};

const describeKeyLog = (log: SeasonEventLog | null, formatter: (log: SeasonEventLog) => string) =>
  log ? formatter(log) : "暂无记录";

const getToneClass = (value: number) =>
  value > 0 ? "text-emerald-300" : value < 0 ? "text-rose-300" : "text-neutral-200";

export function EventLogPanel({ logs, variant = "live" }: EventLogPanelProps) {
  const stats = getSeasonEventLogStats(logs);
  const title = variant === "summary" ? "赛季事件回顾" : "赛季事件日志";

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">{title}</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {stats.total} 个交易日
        </span>
      </div>

      {stats.total === 0 ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">
          暂无事件日志，完成一个交易日后将开始记录市场环境、收益、信心和排名变化。
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">已记录交易日数</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">{stats.total}</p>
            </div>
            <div className="rounded-lg border border-emerald-800/70 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-2 text-sm text-emerald-200">
                <TrendingUp className="h-4 w-4" />
                <span>最大单日收益</span>
              </div>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {stats.largestGain ? formatPercent(stats.largestGain.portfolioReturn, { signed: true }) : "暂无"}
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                {stats.largestGain ? `Day ${stats.largestGain.day}` : "暂无记录"}
              </p>
            </div>
            <div className="rounded-lg border border-rose-800/70 bg-rose-950/20 p-4">
              <div className="flex items-center gap-2 text-sm text-rose-200">
                <TrendingDown className="h-4 w-4" />
                <span>最大单日亏损</span>
              </div>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {stats.largestLoss ? formatPercent(stats.largestLoss.portfolioReturn, { signed: true }) : "暂无"}
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                {stats.largestLoss ? `Day ${stats.largestLoss.day}` : "暂无记录"}
              </p>
            </div>
            <div className="rounded-lg border border-amber-800/70 bg-amber-950/20 p-4">
              <div className="flex items-center gap-2 text-sm text-amber-200">
                <Users className="h-4 w-4" />
                <span>信心最大下降</span>
              </div>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {stats.largestConfidenceDrop
                  ? formatConfidenceChange(stats.largestConfidenceDrop.confidenceChange)
                  : "暂无"}
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                {stats.largestConfidenceDrop ? `Day ${stats.largestConfidenceDrop.day}` : "暂无记录"}
              </p>
            </div>
            <div
              className={`rounded-lg border p-4 ${
                stats.liquidationLog
                  ? "border-rose-700/70 bg-rose-950/30"
                  : "border-neutral-800 bg-black/20"
              }`}
            >
              <div className="flex items-center gap-2 text-sm text-neutral-300">
                <AlertTriangle className="h-4 w-4" />
                <span>清盘事件</span>
              </div>
              <p className={stats.liquidationLog ? "mt-2 font-semibold text-rose-200" : "mt-2 font-semibold text-white"}>
                {stats.liquidationLog ? `Day ${stats.liquidationLog.day}` : "未触发"}
              </p>
            </div>
          </div>

          {variant === "summary" ? (
            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">最大收益日</p>
                <p className="mt-2 text-sm leading-6 text-neutral-200">
                  {describeKeyLog(
                    stats.largestGain,
                    (log) => `Day ${log.day}：组合收益 ${formatPercent(log.portfolioReturn, { signed: true })}。`,
                  )}
                </p>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">最大亏损日</p>
                <p className="mt-2 text-sm leading-6 text-neutral-200">
                  {describeKeyLog(
                    stats.largestLoss,
                    (log) => `Day ${log.day}：组合收益 ${formatPercent(log.portfolioReturn, { signed: true })}。`,
                  )}
                </p>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">信心下降最多</p>
                <p className="mt-2 text-sm leading-6 text-neutral-200">
                  {describeKeyLog(
                    stats.largestConfidenceDrop,
                    (log) => `Day ${log.day}：投资人信心 ${formatConfidenceChange(log.confidenceChange)} 点。`,
                  )}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-5 space-y-3">
            <p className="text-sm font-medium text-neutral-300">最近 5 条日志</p>
            {stats.recentLogs.map((log) => (
              <details
                key={log.day}
                className={`rounded-lg border bg-black/20 p-4 ${
                  log.isLiquidationEvent ? "border-rose-700/70" : "border-neutral-800"
                }`}
                open={variant === "summary" && log.isLiquidationEvent}
              >
                <summary className="cursor-pointer list-none">
                  <div className="grid gap-3 lg:grid-cols-[88px_minmax(0,1fr)_150px_150px_150px]">
                    <div>
                      <p className="font-mono text-sm text-teal-200">Day {log.day}</p>
                      <p className="mt-1 text-xs text-neutral-500">{log.marketRegimeName}</p>
                    </div>
                    <div>
                      <p className="font-medium text-white">{log.newsTitle}</p>
                      <p className="mt-1 truncate text-sm text-neutral-400">{log.researchReportTitle}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">组合收益</p>
                      <p className={`font-mono text-sm font-semibold ${getToneClass(log.portfolioReturn)}`}>
                        {formatPercent(log.portfolioReturn, { signed: true })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">投资人信心</p>
                      <p className={`font-mono text-sm font-semibold ${getToneClass(log.confidenceChange)}`}>
                        {log.investorConfidenceBefore}
                        {" -> "}
                        {log.investorConfidenceAfter}
                        <span className="ml-1">({formatConfidenceChange(log.confidenceChange)})</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">基金规模变化</p>
                      <p className={`font-mono text-sm font-semibold ${getToneClass(log.aumFlow)}`}>
                        {formatSignedMoney(log.aumFlow)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg border border-neutral-700 bg-neutral-950/60 px-2 py-1 text-neutral-300">
                      累计收益 {formatPercent(log.cumulativeReturn, { signed: true })}
                    </span>
                    <span className="rounded-lg border border-neutral-700 bg-neutral-950/60 px-2 py-1 text-neutral-300">
                      风险 {log.riskLevel ? riskLevelLabels[log.riskLevel] : "暂无"}
                    </span>
                    <span className="rounded-lg border border-neutral-700 bg-neutral-950/60 px-2 py-1 text-neutral-300">
                      最大风险来源 {log.largestRiskSource ? riskSourceLabels[log.largestRiskSource] : "暂无"}
                    </span>
                    {log.committeeComment ? (
                      <span className="rounded-lg border border-amber-700/70 bg-amber-950/30 px-2 py-1 text-amber-200">
                        投委会：{log.committeeStatus ? committeeStatusLabels[log.committeeStatus] : "已评价"}
                      </span>
                    ) : null}
                    {log.isLiquidationEvent ? (
                      <span className="rounded-lg border border-rose-700/70 bg-rose-950/30 px-2 py-1 text-rose-200">
                        清盘事件
                      </span>
                    ) : null}
                  </div>
                </summary>

                <div className="mt-4 grid gap-3 border-t border-neutral-800 pt-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                    <p className="text-xs text-neutral-500">资产配置</p>
                    <p className="mt-2 text-sm text-neutral-200">
                      股票 {log.equityAllocation}% / 债券 {log.bondAllocation}% / 商品 {log.commodityAllocation}% / 现金{" "}
                      {log.cashAllocation}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                    <p className="text-xs text-neutral-500">资产收益</p>
                    <p className="mt-2 text-sm text-neutral-200">
                      股票 {formatPercent(log.equityReturn, { signed: true })} / 债券{" "}
                      {formatPercent(log.bondReturn, { signed: true })} / 商品{" "}
                      {formatPercent(log.commodityReturn, { signed: true })} / 现金{" "}
                      {formatPercent(log.cashReturn, { signed: true })}
                    </p>
                  </div>
                  <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                    <p className="text-xs text-neutral-500">净值与回撤</p>
                    <p className="mt-2 text-sm text-neutral-200">
                      {formatMoney(log.portfolioValue)} / {formatDrawdown(log.maxDrawdown)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                    <p className="text-xs text-neutral-500">排名与规模</p>
                    <p className="mt-2 text-sm text-neutral-200">
                      {formatRankingMove(log.rankingBefore, log.rankingAfter)} / {formatMoney(log.fundAumAfter)}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      资金流 {formatPercent(log.aumFlowRate, { signed: true })}
                    </p>
                  </div>
                </div>

                {log.committeeComment ? (
                  <p className="mt-3 rounded-lg border border-amber-800/70 bg-amber-950/20 p-3 text-sm leading-6 text-amber-100">
                    {log.committeeComment}
                  </p>
                ) : null}
              </details>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
