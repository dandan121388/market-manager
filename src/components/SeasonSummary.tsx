import { AlertTriangle, BarChart3, Medal, RotateCcw, ShieldAlert } from "lucide-react";
import { AchievementsPanel } from "./AchievementsPanel";
import { CareerAnalyticsPanel } from "./CareerAnalyticsPanel";
import { CareerHistoryPanel } from "./CareerHistoryPanel";
import { EventLogPanel } from "./EventLogPanel";
import { FundManagerScorePanel } from "./FundManagerScorePanel";
import { KeyTurningPointsPanel } from "./KeyTurningPointsPanel";
import { ReportExportPanel } from "./ReportExportPanel";
import { StrategyTagsPanel } from "./StrategyTagsPanel";
import type { GameState, RankingRow, RiskLevel, RiskSource, SeasonRecord } from "../types";
import { formatDrawdown, formatMoney, formatPercent } from "../utils/format";
import {
  getAnalystPerformanceLeaders,
  getAssetAttributionStats,
  getMarketRegimeSummary,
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

const contributionRows = [
  { key: "equityContribution", label: "股票累计贡献" },
  { key: "bondContribution", label: "债券累计贡献" },
  { key: "commodityContribution", label: "商品累计贡献" },
  { key: "cashContribution", label: "现金累计贡献" },
] as const;

const getOneLineSummary = ({
  state,
  targetMet,
  drawdownControlled,
}: {
  state: GameState;
  targetMet: boolean;
  drawdownControlled: boolean;
}) => {
  const grade = state.fundManagerScore?.grade;

  if (state.isLiquidated) {
    return "投资人信心跌破最低安全线，本赛季以清盘告终，核心问题集中在信心管理和风险控制。";
  }

  if ((grade === "S" || grade === "A") && targetMet && drawdownControlled) {
    return "本赛季收益、风险控制和投资人关系表现较强，适合作为高质量管理案例展示。";
  }

  if (targetMet && drawdownControlled) {
    return "本赛季完成收益目标且守住回撤约束，整体管理质量较为稳健。";
  }

  if (!drawdownControlled) {
    return "本赛季的主要短板是回撤压力，后续需要降低集中暴露并优化风险预算。";
  }

  if (!targetMet) {
    return "本赛季风险控制尚可，但收益进度不足，资产配置效率仍有提升空间。";
  }

  return "本赛季已完成完整经营闭环，可从评分、归因、事件日志和策略画像继续复盘。";
};

const Metric = ({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "neutral" | "positive" | "negative" | "warning";
}) => {
  const valueClass =
    tone === "positive"
      ? "text-emerald-300"
      : tone === "negative"
        ? "text-rose-300"
        : tone === "warning"
          ? "text-amber-200"
          : "text-white";

  return (
    <div className="rounded-lg border border-white/10 bg-black/20 p-4">
      <p className="text-sm text-neutral-400">{label}</p>
      <p className={`mt-2 break-words font-mono text-2xl font-semibold ${valueClass}`}>{value}</p>
      {detail ? <p className="mt-1 text-sm leading-5 text-neutral-500">{detail}</p> : null}
    </div>
  );
};

export function SeasonSummary({
  state,
  rankingRows,
  onReset,
  seasonRecords = [],
  onClearSeasonRecords,
}: SeasonSummaryProps) {
  const player = rankingRows.find((row) => row.isPlayer);
  const rank = player?.rank ?? 0;
  const finalReturn = state.portfolioValue / INITIAL_CAPITAL - 1;
  const targetMet = isReturnTargetMet(state);
  const drawdownControlled = isDrawdownWithinLimit(state);
  const attributionStats = getAssetAttributionStats(state.assetAttributionRecords ?? []);
  const riskStats = getRiskAttributionStats(state.riskAttributionHistory ?? []);
  const latestRisk = riskStats.latest;
  const researchStats = getResearchAccuracyStats(state.researchAccuracyRecords ?? []);
  const analystLeaders = getAnalystPerformanceLeaders(state.analystPerformance ?? []);
  const marketRegimeSummary = getMarketRegimeSummary(state.marketRegimeHistory ?? []);
  const oneLineSummary = getOneLineSummary({ state, targetMet, drawdownControlled });
  const title = state.isLiquidated ? "基金被迫清盘" : "赛季结束";
  const subtitle = state.isLiquidated ? "Redemption Pressure" : "Season Closed";

  return (
    <section
      className={`rounded-lg border p-4 shadow-terminal sm:p-5 ${
        state.isLiquidated ? "border-rose-700/70 bg-rose-950/25" : "border-teal-700/60 bg-teal-950/20"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-white/5">
            {state.isLiquidated ? (
              <AlertTriangle className="h-6 w-6 text-rose-200" />
            ) : (
              <Medal className="h-6 w-6 text-teal-200" />
            )}
          </div>
          <div>
            <p className={state.isLiquidated ? "text-sm text-rose-200" : "text-sm text-teal-200"}>{subtitle}</p>
            <h2 className="text-2xl font-semibold text-white">{title}</h2>
          </div>
        </div>
        <button
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-medium text-neutral-100 transition hover:bg-white hover:text-neutral-950 sm:w-auto"
          type="button"
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4" />
          Restart Game
        </button>
      </div>

      {state.isLiquidated ? (
        <p className="mt-4 rounded-lg border border-rose-800/70 bg-black/20 p-4 text-sm leading-6 text-rose-100">
          投资人信心跌破最低安全线，基金遭遇持续赎回压力，被迫提前结束运作。
        </p>
      ) : null}

      <FundManagerScorePanel score={state.fundManagerScore} />

      <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-teal-300" />
          <h3 className="font-semibold text-white">一句话赛季总结</h3>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-200">{oneLineSummary}</p>
      </section>

      <section className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">核心业绩指标</h3>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
            {state.selectedFundType.name} / {state.selectedFundType.style}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="最终组合净值" value={formatMoney(state.portfolioValue)} />
          <Metric
            label="累计收益率"
            value={formatPercent(finalReturn, { signed: true })}
            tone={finalReturn >= 0 ? "positive" : "negative"}
          />
          <Metric label="最大回撤" value={formatDrawdown(state.maxDrawdown)} tone="warning" />
          <Metric label="最终排名" value={rank > 0 ? `#${rank}` : "N/A"} detail={`共 ${rankingRows.length} 只基金`} />
          <Metric label="最终基金规模" value={formatMoney(state.fundAum)} />
          <Metric label="最终投资人信心" value={`${state.investorConfidence}`} />
          <Metric
            label="收益目标"
            value={targetMet ? "已完成" : "未完成"}
            detail={`目标 ${formatPercent(state.selectedFundType.returnTarget, { digits: 1 })}`}
            tone={targetMet ? "positive" : "negative"}
          />
          <Metric
            label="回撤控制"
            value={drawdownControlled ? "控制住" : "已突破"}
            detail={`红线 ${formatPercent(state.selectedFundType.maxDrawdownLimit, { digits: 1 })}`}
            tone={drawdownControlled ? "positive" : "negative"}
          />
        </div>
      </section>

      <div className="mt-5">
        <StrategyTagsPanel strategyTags={state.strategyTags ?? []} />
      </div>

      <div className="mt-5">
        <KeyTurningPointsPanel keyTurningPoints={state.keyTurningPoints ?? []} />
      </div>

      <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">收益归因</h3>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
            {attributionStats.total} 个交易日
          </span>
        </div>
        {attributionStats.total === 0 ? (
          <p className="mt-3 text-sm leading-6 text-neutral-300">暂无资产归因记录。</p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {contributionRows.map((row) => (
                <Metric
                  key={row.key}
                  label={row.label}
                  value={formatPercent(attributionStats.cumulative[row.key], { signed: true })}
                  tone={attributionStats.cumulative[row.key] >= 0 ? "positive" : "negative"}
                />
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Metric
                label="最大正贡献资产"
                value={attributionStats.maxPositiveAsset.label}
                detail={formatPercent(attributionStats.maxPositiveAsset.value, { signed: true })}
                tone="positive"
              />
              <Metric
                label="最大负贡献资产"
                value={attributionStats.maxNegativeAsset.label}
                detail={formatPercent(attributionStats.maxNegativeAsset.value, { signed: true })}
                tone="negative"
              />
            </div>
          </>
        )}
      </section>

      <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-300" />
            <h3 className="text-lg font-semibold text-white">风险归因</h3>
          </div>
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-400">
            {riskStats.total} 个交易日
          </span>
        </div>
        {!latestRisk ? (
          <p className="mt-3 text-sm leading-6 text-neutral-300">暂无风险归因记录。</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Metric label="最后一天总风险分数" value={latestRisk.totalRiskScore.toFixed(2)} />
            <Metric label="最后一天风险等级" value={riskLevelLabels[latestRisk.riskLevel]} tone="warning" />
            <Metric
              label="最大风险来源"
              value={latestRisk.largestRiskSource ? riskSourceLabels[latestRisk.largestRiskSource] : "N/A"}
            />
            <Metric label="集中暴露天数" value={`${riskStats.concentrationDays}`} />
            <Metric label="极高风险天数" value={`${riskStats.extremeRiskDays}`} tone="negative" />
          </div>
        )}
      </section>

      <div className="mt-5">
        <AchievementsPanel achievements={state.achievements ?? []} />
      </div>

      <div className="mt-5">
        <ReportExportPanel state={state} />
      </div>

      {state.seasonRecordSaved ? (
        <p className="mt-5 rounded-lg border border-teal-700/60 bg-teal-950/20 p-4 text-sm text-teal-100">
          本赛季结果已保存至历史赛季记录。
        </p>
      ) : null}

      <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <h3 className="text-lg font-semibold text-white">研究员与市场复盘</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="研究员整体命中率" value={formatPercent(researchStats.overallAccuracy)} />
          <Metric label="股票观点命中率" value={formatPercent(researchStats.equityAccuracy)} />
          <Metric label="债券观点命中率" value={formatPercent(researchStats.bondAccuracy)} />
          <Metric label="最终评估次数" value={`${researchStats.total}`} />
          <Metric
            label="最佳研究员"
            value={analystLeaders.best ? analystLeaders.best.analystType : "样本不足"}
            detail={analystLeaders.best ? formatPercent(analystLeaders.best.overallAccuracy) : undefined}
          />
          <Metric
            label="最弱研究员"
            value={analystLeaders.worst ? analystLeaders.worst.analystType : "样本不足"}
            detail={analystLeaders.worst ? formatPercent(analystLeaders.worst.overallAccuracy) : undefined}
          />
          <Metric
            label="出现最多市场环境"
            value={marketRegimeSummary.mostFrequentRegime?.regime.name ?? "暂无记录"}
            detail={
              marketRegimeSummary.mostFrequentRegime
                ? `${marketRegimeSummary.mostFrequentRegime.days} 天`
                : undefined
            }
          />
          <Metric label="高波动环境天数" value={`${marketRegimeSummary.highVolatilityDays}`} />
        </div>
      </section>

      <div className="mt-5">
        <EventLogPanel logs={state.seasonEventLogs ?? []} variant="summary" />
      </div>

      <div className="mt-5 space-y-5">
        <CareerAnalyticsPanel records={seasonRecords} />
        {onClearSeasonRecords ? <CareerHistoryPanel records={seasonRecords} onClear={onClearSeasonRecords} /> : null}
      </div>
    </section>
  );
}
