import { AlertTriangle, Medal, RotateCcw } from "lucide-react";
import { AchievementsPanel } from "./AchievementsPanel";
import { CareerAnalyticsPanel } from "./CareerAnalyticsPanel";
import { CareerHistoryPanel } from "./CareerHistoryPanel";
import { EventLogPanel } from "./EventLogPanel";
import { FundManagerScorePanel } from "./FundManagerScorePanel";
import { KeyTurningPointsPanel } from "./KeyTurningPointsPanel";
import { ReportExportPanel } from "./ReportExportPanel";
import { StrategyTagsPanel } from "./StrategyTagsPanel";
import type { AnalystPerformance, AnalystRating, AnalystType, GameState, RankingRow, SeasonRecord } from "../types";
import { formatDrawdown, formatMoney, formatPercent } from "../utils/format";
import {
  getAnalystPerformanceLeaders,
  getAssetAttributionStats,
  getMarketRegimeSummary,
  getManagerRating,
  getResearchAccuracyStats,
  getRiskAttributionStats,
  INITIAL_CAPITAL,
  isDrawdownWithinLimit,
  isReturnTargetMet,
} from "../utils/game";

interface SeasonSummaryProps {
  state: GameState;
  rankingRows: RankingRow[];
  onReset: () => void;
  seasonRecords?: SeasonRecord[];
  onClearSeasonRecords?: () => void;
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

const analystAccuracyText = (analyst: AnalystPerformance) =>
  analyst.totalReports >= 3 ? formatPercent(analyst.overallAccuracy) : "N/A";

const attributionRows = [
  { key: "equityContribution", label: "股票累计贡献" },
  { key: "bondContribution", label: "债券累计贡献" },
  { key: "commodityContribution", label: "商品累计贡献" },
  { key: "cashContribution", label: "现金累计贡献" },
] as const;

const riskLevelLabels = {
  low: "低风险",
  medium: "中等风险",
  high: "高风险",
  extreme: "极高风险",
} as const;

export function SeasonSummary({
  state,
  rankingRows,
  onReset,
  seasonRecords = [],
  onClearSeasonRecords,
}: SeasonSummaryProps) {
  const player = rankingRows.find((row) => row.isPlayer);
  const rank = player?.rank ?? rankingRows.length;
  const rating = getManagerRating(state, rank);
  const finalReturn = state.portfolioValue / INITIAL_CAPITAL - 1;
  const isLiquidated = state.isLiquidated;
  const targetMet = isReturnTargetMet(state);
  const drawdownControlled = isDrawdownWithinLimit(state);
  const committeeLabel = state.lastCommitteeReviewDay
    ? `Day ${state.lastCommitteeReviewDay} Review`
    : "暂无阶段性评价";
  const researchStats = getResearchAccuracyStats(state.researchAccuracyRecords);
  const analystLeaders = getAnalystPerformanceLeaders(state.analystPerformance);
  const marketRegimeSummary = getMarketRegimeSummary(state.marketRegimeHistory);
  const attributionStats = getAssetAttributionStats(state.assetAttributionRecords);
  const riskAttributionStats = getRiskAttributionStats(state.riskAttributionHistory);
  const latestRiskAttribution = riskAttributionStats.latest;

  return (
    <section
      className={`rounded-lg border p-5 shadow-terminal ${
        isLiquidated
          ? "border-rose-700/70 bg-rose-950/25"
          : "border-teal-700/60 bg-teal-950/20"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-white/5">
            {isLiquidated ? (
              <AlertTriangle className="h-6 w-6 text-rose-200" />
            ) : (
              <Medal className="h-6 w-6 text-teal-200" />
            )}
          </div>
          <div>
            <p className={isLiquidated ? "text-sm text-rose-200" : "text-sm text-teal-200"}>
              {isLiquidated ? "基金被迫清盘" : "赛季结束"}
            </p>
            <h2 className="text-2xl font-semibold text-white">{isLiquidated ? "赎回压力击穿安全线" : rating}</h2>
          </div>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-medium text-neutral-100 transition hover:bg-white hover:text-neutral-950"
          type="button"
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4" />
          Restart Game
        </button>
      </div>

      {isLiquidated ? (
        <p className="mt-4 rounded-lg border border-rose-800/70 bg-black/20 p-4 text-sm leading-6 text-rose-100">
          投资人信心跌破最低安全线，基金遭遇持续赎回压力，被迫提前结束运作。
        </p>
      ) : null}

      <FundManagerScorePanel score={state.fundManagerScore} />
      <AchievementsPanel achievements={state.achievements} />
      <StrategyTagsPanel strategyTags={state.strategyTags} />
      <div className="mt-5">
        <KeyTurningPointsPanel keyTurningPoints={state.keyTurningPoints} />
      </div>
      <div className="mt-5">
        <EventLogPanel logs={state.seasonEventLogs} variant="summary" />
      </div>
      <div className="mt-5">
        <ReportExportPanel state={state} />
      </div>

      {state.seasonRecordSaved ? (
        <p className="mt-5 rounded-lg border border-teal-700/60 bg-teal-950/20 p-4 text-sm text-teal-100">
          本赛季结果已保存至历史赛季记录。
        </p>
      ) : null}

      <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-neutral-300">最后一次投资委员会评价</p>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
            {committeeLabel}
          </span>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-200">
          {state.investmentCommitteeComment || "本局尚未触发阶段性评价。"}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">出现最多的市场环境</p>
          <p className="mt-2 text-xl font-semibold text-white">
            {marketRegimeSummary.mostFrequentRegime?.regime.name ?? "暂无记录"}
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            {marketRegimeSummary.mostFrequentRegime
              ? `${marketRegimeSummary.mostFrequentRegime.days} 天`
              : "0 天"}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">高波动环境出现天数</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {marketRegimeSummary.highVolatilityDays}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最后一天市场环境</p>
          <p className="mt-2 text-xl font-semibold text-white">
            {marketRegimeSummary.lastRegime?.name ?? "暂无记录"}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-neutral-300">资产表现归因总结</p>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
            {attributionStats.total} 个交易日
          </span>
        </div>
        {attributionStats.total === 0 ? (
          <p className="mt-3 text-sm leading-6 text-neutral-300">暂无资产归因记录。</p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {attributionRows.map((row) => (
                <div key={row.key} className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
                  <p className="text-sm text-neutral-400">{row.label}</p>
                  <p className="mt-2 font-mono text-xl font-semibold text-white">
                    {formatPercent(attributionStats.cumulative[row.key], { signed: true })}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-800/70 bg-emerald-950/20 p-4">
                <p className="text-sm text-emerald-200">最大正贡献资产</p>
                <p className="mt-2 font-semibold text-white">{attributionStats.maxPositiveAsset.label}</p>
                <p className="mt-1 font-mono text-lg text-emerald-200">
                  {formatPercent(attributionStats.maxPositiveAsset.value, { signed: true })}
                </p>
              </div>
              <div className="rounded-lg border border-rose-800/70 bg-rose-950/20 p-4">
                <p className="text-sm text-rose-200">最大负贡献资产</p>
                <p className="mt-2 font-semibold text-white">{attributionStats.maxNegativeAsset.label}</p>
                <p className="mt-1 font-mono text-lg text-rose-200">
                  {formatPercent(attributionStats.maxNegativeAsset.value, { signed: true })}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-neutral-300">风险归因总结</p>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
            {riskAttributionStats.total} 个交易日
          </span>
        </div>
        {!latestRiskAttribution ? (
          <p className="mt-3 text-sm leading-6 text-neutral-300">暂无风险归因记录。</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="text-sm text-neutral-400">最后一天总风险分数</p>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {latestRiskAttribution.totalRiskScore.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="text-sm text-neutral-400">最后一天风险等级</p>
              <p className="mt-2 font-semibold text-white">
                {riskLevelLabels[latestRiskAttribution.riskLevel]}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="text-sm text-neutral-400">最后一天最大风险来源</p>
              <p className="mt-2 font-semibold text-white">
                {latestRiskAttribution.largestRiskSource
                  ? riskAttributionStats.labels[latestRiskAttribution.largestRiskSource]
                  : "暂无"}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="text-sm text-neutral-400">集中暴露天数</p>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {riskAttributionStats.concentrationDays}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="text-sm text-neutral-400">极高风险天数</p>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {riskAttributionStats.extremeRiskDays}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">研究员整体命中率</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {formatPercent(researchStats.overallAccuracy)}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">股票观点命中率</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {formatPercent(researchStats.equityAccuracy)}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">债券观点命中率</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {formatPercent(researchStats.bondAccuracy)}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终评估次数</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{researchStats.total}</p>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-neutral-300">研究员表现分层</p>
          {analystLeaders.best && analystLeaders.worst ? (
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="rounded-lg border border-emerald-700/70 bg-emerald-950/30 px-3 py-1 text-emerald-200">
                最佳：{analystLabels[analystLeaders.best.analystType]}
              </span>
              <span className="rounded-lg border border-rose-700/70 bg-rose-950/30 px-3 py-1 text-rose-200">
                最弱：{analystLabels[analystLeaders.worst.analystType]}
              </span>
            </div>
          ) : (
            <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
              样本数量不足，无法评估最佳和最弱研究员。
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {state.analystPerformance.map((analyst) => (
            <div key={analyst.analystType} className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <p className="font-medium text-white">{analystLabels[analyst.analystType]}</p>
              <p className="mt-1 text-sm text-neutral-500">{analyst.totalReports} 份报告</p>
              <p className="mt-3 text-sm text-neutral-400">最终评级</p>
              <p className="mt-1 font-semibold text-neutral-100">{ratingLabels[analyst.rating]}</p>
              <p className="mt-3 text-sm text-neutral-400">整体命中率</p>
              <p className="mt-1 font-mono text-lg text-white">{analystAccuracyText(analyst)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {isLiquidated ? (
          <div className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="text-sm text-neutral-400">清盘交易日</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-white">D{state.currentDay}</p>
          </div>
        ) : null}
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">基金类型</p>
          <p className="mt-2 text-xl font-semibold text-white">{state.selectedFundType.name}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终组合净值</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{formatMoney(state.portfolioValue)}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终收益率</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold ${
              finalReturn >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            {formatPercent(finalReturn, { signed: true })}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最大回撤</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-amber-200">
            {formatDrawdown(state.maxDrawdown)}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终商品指数</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {state.assetPrices.commodity.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终基金规模</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{formatMoney(state.fundAum)}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终投资人信心</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{state.investorConfidence}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最终排名</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">#{rank}</p>
        </div>
        {!isLiquidated ? (
          <>
            <div className="rounded-lg border border-white/10 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">收益目标</p>
              <p className={targetMet ? "mt-2 font-semibold text-emerald-300" : "mt-2 font-semibold text-rose-300"}>
                {targetMet ? "已完成" : "未完成"}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">回撤控制</p>
              <p
                className={
                  drawdownControlled ? "mt-2 font-semibold text-emerald-300" : "mt-2 font-semibold text-rose-300"
                }
              >
                {drawdownControlled ? "控制住" : "已突破"}
              </p>
            </div>
          </>
        ) : null}
      </div>

      <div className="mt-5 space-y-5">
        <CareerAnalyticsPanel records={seasonRecords} />
        {onClearSeasonRecords ? (
          <CareerHistoryPanel records={seasonRecords} onClear={onClearSeasonRecords} />
        ) : null}
      </div>
    </section>
  );
}
