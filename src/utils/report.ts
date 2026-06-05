import type {
  AnalystType,
  GameState,
  KeyTurningPoint,
  RiskLevel,
  RiskSource,
  SeasonEventLog,
} from "../types";
import { formatDrawdown, formatMoney, formatPercent, formatSignedMoney } from "./format";
import {
  getAnalystPerformanceLeaders,
  getAssetAttributionStats,
  getMarketRegimeSummary,
  getRankingRows,
  getResearchAccuracyStats,
  getRiskAttributionStats,
  INITIAL_CAPITAL,
} from "./game";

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

const analystLabels: Record<AnalystType, string> = {
  macro: "宏观研究员",
  equity: "权益研究员",
  fixedIncome: "固收研究员",
  risk: "风险研究员",
};

const safeArray = <T>(value: T[] | undefined | null): T[] => (Array.isArray(value) ? value : []);

const safeText = (value: string | undefined | null, fallback = "暂无数据") => value || fallback;

const safeMoney = (value: number | undefined | null) =>
  typeof value === "number" && Number.isFinite(value) ? formatMoney(value) : "暂无数据";

const safePercent = (value: number | undefined | null, options?: { signed?: boolean }) =>
  typeof value === "number" && Number.isFinite(value) ? formatPercent(value, options) : "暂无数据";

const markdownList = (items: string[], emptyText = "- 暂无数据") =>
  items.length > 0 ? items.join("\n") : emptyText;

const getFinalRanking = (state: GameState) => getRankingRows(state).find((row) => row.isPlayer)?.rank ?? 0;

const getEndReasonLabel = (state: GameState) => {
  if (state.isLiquidated || state.endReason === "liquidated") {
    return "被迫清盘";
  }

  if (state.endReason === "completed" || state.isFinished) {
    return "正常完成";
  }

  return "未结束";
};

const formatRiskSource = (source: RiskSource | null | undefined) =>
  source ? riskSourceLabels[source] : "暂无数据";

const formatRiskLevel = (level: RiskLevel | null | undefined) =>
  level ? riskLevelLabels[level] : "暂无数据";

const getManagementSummary = (state: GameState) => {
  const score = state.fundManagerScore;

  if (state.isLiquidated) {
    return "本赛季因投资人信心跌破最低安全线而提前清盘，说明组合表现、赎回压力管理和风险控制均出现严重问题。后续应优先降低回撤暴露，稳定投资人预期。";
  }

  if (!score) {
    return "本赛季暂无完整基金经理评分，建议结合收益、回撤、投资人信心和事件日志继续复盘。";
  }

  if (score.grade === "S" || score.grade === "A") {
    return "本赛季整体管理质量优秀，收益目标、风险控制和投资人关系表现较强，体现出较成熟的多资产管理能力。";
  }

  if (score.grade === "B" || score.grade === "C") {
    return "本赛季整体达到基本管理要求，但收益效率、回撤控制或投资人信心仍有优化空间，后续需要提高调仓纪律和风险预算使用效率。";
  }

  return "本赛季管理表现承压，收益不足、回撤压力或投资人信心不足对最终评分形成拖累，后续应优先改善风险控制和资金稳定性。";
};

const formatEventLogLine = (log: SeasonEventLog) =>
  `- Day ${log.day}：${log.marketRegimeName} / ${log.newsTitle}，组合收益 ${formatPercent(
    log.portfolioReturn,
    { signed: true },
  )}，信心变化 ${log.confidenceChange >= 0 ? "+" : ""}${log.confidenceChange}，基金规模变化 ${formatSignedMoney(
    log.aumFlow,
  )}`;

const formatTurningPointLine = (point: KeyTurningPoint) =>
  `- Day ${point.day}｜${point.title}：${point.description}`;

export const generateSeasonReportMarkdown = (gameState: GameState): string => {
  const strategyTags = safeArray(gameState.strategyTags);
  const achievements = safeArray(gameState.achievements).filter((achievement) => achievement.unlocked);
  const keyTurningPoints = safeArray(gameState.keyTurningPoints);
  const assetAttributionRecords = safeArray(gameState.assetAttributionRecords);
  const riskAttributionHistory = safeArray(gameState.riskAttributionHistory);
  const researchAccuracyRecords = safeArray(gameState.researchAccuracyRecords);
  const analystPerformance = safeArray(gameState.analystPerformance);
  const marketRegimeHistory = safeArray(gameState.marketRegimeHistory);
  const seasonEventLogs = safeArray(gameState.seasonEventLogs);
  const finalRanking = getFinalRanking(gameState);
  const cumulativeReturn = gameState.portfolioValue / INITIAL_CAPITAL - 1;
  const score = gameState.fundManagerScore;
  const attributionStats = getAssetAttributionStats(assetAttributionRecords);
  const riskStats = getRiskAttributionStats(riskAttributionHistory);
  const researchStats = getResearchAccuracyStats(researchAccuracyRecords);
  const analystLeaders = getAnalystPerformanceLeaders(analystPerformance);
  const marketRegimeSummary = getMarketRegimeSummary(marketRegimeHistory);
  const latestRisk = riskStats.latest;
  const recentLogs = seasonEventLogs.slice(-5).reverse();

  return `# Market Manager Season Report

## 基本信息

- 基金类型：${safeText(gameState.selectedFundType?.name)}
- 基金风格：${safeText(gameState.selectedFundType?.style)}
- 结束方式：${getEndReasonLabel(gameState)}
- 最终交易日：Day ${gameState.currentDay ?? "暂无数据"}
- 是否清盘：${gameState.isLiquidated ? "是" : "否"}

## 核心业绩

- 最终组合净值：${safeMoney(gameState.portfolioValue)}
- 累计收益率：${safePercent(cumulativeReturn, { signed: true })}
- 最大回撤：${formatDrawdown(gameState.maxDrawdown ?? 0)}
- 最终排名：${finalRanking > 0 ? `#${finalRanking}` : "暂无数据"}
- 最终基金规模：${safeMoney(gameState.fundAum)}
- 最终投资人信心：${gameState.investorConfidence ?? "暂无数据"}

## 基金经理评分

- 总分：${score ? score.totalScore : "暂无评分"}
- 评级：${score ? score.grade : "暂无评分"}
- 称号：${score ? score.title : "暂无评分"}
- 综合评价：${score ? score.summary : "暂无评分"}
- 收益得分：${score ? score.returnScore : "暂无评分"}
- 风险得分：${score ? score.riskScore : "暂无评分"}
- 投资人信心得分：${score ? score.confidenceScore : "暂无评分"}
- 基金规模得分：${score ? score.aumScore : "暂无评分"}
- 排名得分：${score ? score.rankingScore : "暂无评分"}

## 策略画像

${markdownList(strategyTags.map((tag) => `- ${tag.title}：${tag.description}`), "- 暂无策略标签")}

## 解锁成就

${markdownList(achievements.map((achievement) => `- ${achievement.title}：${achievement.description}`), "- 暂无解锁成就")}

## 关键转折点

${markdownList(keyTurningPoints.map(formatTurningPointLine), "- 本赛季未出现明显关键转折点")}

## 收益归因

- 股票累计贡献：${safePercent(attributionStats.cumulative.equityContribution, { signed: true })}
- 债券累计贡献：${safePercent(attributionStats.cumulative.bondContribution, { signed: true })}
- 商品累计贡献：${safePercent(attributionStats.cumulative.commodityContribution, { signed: true })}
- 现金累计贡献：${safePercent(attributionStats.cumulative.cashContribution, { signed: true })}
- 最大正贡献资产：${attributionStats.total > 0 ? `${attributionStats.maxPositiveAsset.label} (${formatPercent(
    attributionStats.maxPositiveAsset.value,
    { signed: true },
  )})` : "暂无数据"}
- 最大负贡献资产：${attributionStats.total > 0 ? `${attributionStats.maxNegativeAsset.label} (${formatPercent(
    attributionStats.maxNegativeAsset.value,
    { signed: true },
  )})` : "暂无数据"}

## 风险归因

- 最后一天风险等级：${formatRiskLevel(latestRisk?.riskLevel)}
- 最大风险来源：${formatRiskSource(latestRisk?.largestRiskSource)}
- 集中暴露天数：${riskStats.concentrationDays}
- 极高风险天数：${riskStats.extremeRiskDays}

## 研究员系统表现

- 研究员报告整体命中率：${safePercent(researchStats.overallAccuracy)}
- 股票观点命中率：${safePercent(researchStats.equityAccuracy)}
- 债券观点命中率：${safePercent(researchStats.bondAccuracy)}
- 最佳研究员：${analystLeaders.best ? analystLabels[analystLeaders.best.analystType] : "样本不足"}
- 最弱研究员：${analystLeaders.worst ? analystLabels[analystLeaders.worst.analystType] : "样本不足"}

## 市场环境总结

- 出现次数最多的市场环境：${
    marketRegimeSummary.mostFrequentRegime
      ? `${marketRegimeSummary.mostFrequentRegime.regime.name} (${marketRegimeSummary.mostFrequentRegime.days} 天)`
      : "暂无数据"
  }
- 高波动环境天数：${marketRegimeSummary.highVolatilityDays}
- 最后一天市场环境：${marketRegimeSummary.lastRegime?.name ?? "暂无数据"}

## 事件日志摘要

${markdownList(recentLogs.map(formatEventLogLine), "- 暂无事件日志")}

## 管理总结

${getManagementSummary(gameState)}
`;
};

export const downloadMarkdownReport = (markdown: string, filename: string): void => {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
