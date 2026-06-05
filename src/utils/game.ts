import { MARKET_REGIMES, STABLE_MARKET_REGIME } from "../data/marketRegimes";
import { NEWS_TEMPLATES } from "../data/newsEvents";
import { RESEARCH_REPORT_TEMPLATES } from "../data/researchReports";
import type {
  AccuracyTag,
  Allocation,
  Achievement,
  AnalystPerformance,
  AnalystRating,
  AnalystType,
  AssetAttributionRecord,
  AssetPrices,
  CommitteeStatus,
  DayRecord,
  FundState,
  FundManagerScore,
  FundType,
  FundTypeId,
  GameState,
  KeyTurningPoint,
  KeyTurningPointSeverity,
  KeyTurningPointType,
  MarketRegime,
  MarketRegimeHistoryRecord,
  MarketView,
  NewsEvent,
  RankingRow,
  ResearchAccuracyRecord,
  ResearchReport,
  RiskAttributionSnapshot,
  RiskLevel,
  RiskSource,
  SeasonEventLog,
  StrategyTag,
} from "../types";

export const INITIAL_CAPITAL = 1_000_000;
export const TOTAL_TRADING_DAYS = 30;
export const CASH_DAILY_RETURN = 0.00015;
export const INITIAL_INVESTOR_CONFIDENCE = 70;
export const STORAGE_KEY = "market-manager-save-v1";

const ANALYST_TYPES: AnalystType[] = ["macro", "equity", "fixedIncome", "risk"];

const ANALYST_RATING_SUMMARIES: Record<AnalystRating, string> = {
  elite: "该研究员近期判断质量较高，可以作为重要参考。",
  reliable: "该研究员判断相对稳定，可以作为辅助参考。",
  average: "该研究员判断表现一般，需要结合其他信息使用。",
  unreliable: "该研究员近期判断偏弱，不宜过度依赖。",
  unknown: "样本数量不足，暂时无法判断该研究员观点质量。",
};

const RATING_ACCURACY_PROBABILITY: Record<AnalystRating, number> = {
  elite: 0.8,
  reliable: 0.65,
  average: 0.5,
  unreliable: 0.35,
  unknown: 0.5,
};

const RATING_CONFIDENCE_RANGE: Record<AnalystRating, [number, number]> = {
  elite: [75, 90],
  reliable: [65, 80],
  average: [50, 70],
  unreliable: [40, 65],
  unknown: [50, 70],
};

const RATING_ACCURACY_TAGS: Record<AnalystRating, AccuracyTag[]> = {
  elite: ["high", "medium"],
  reliable: ["medium", "high"],
  average: ["medium", "low"],
  unreliable: ["low", "medium"],
  unknown: ["medium"],
};

export const FUND_TYPES: FundType[] = [
  {
    id: "equity-growth",
    name: "股票成长基金",
    returnTarget: 0.08,
    maxDrawdownLimit: -0.12,
    style: "激进型",
    description: "追求高收益，可以承受较大波动。",
  },
  {
    id: "bond-stable",
    name: "债券稳健基金",
    returnTarget: 0.02,
    maxDrawdownLimit: -0.04,
    style: "稳健型",
    description: "追求稳定收益，严格控制回撤。",
  },
  {
    id: "multi-asset",
    name: "多资产基金",
    returnTarget: 0.04,
    maxDrawdownLimit: -0.07,
    style: "平衡型",
    description: "在股票、债券和现金之间灵活配置。",
  },
  {
    id: "absolute-return",
    name: "绝对收益基金",
    returnTarget: 0.03,
    maxDrawdownLimit: -0.03,
    style: "低波动型",
    description: "重点控制亏损和波动，追求稳定正收益。",
  },
];

const INITIAL_ALLOCATION: Allocation = {
  stock: 40,
  bond: 30,
  commodity: 10,
  cash: 20,
};

const INITIAL_ASSET_PRICES: AssetPrices = {
  stock: 100,
  bond: 100,
  commodity: 100,
  cash: 100,
};

const AI_FUNDS: Array<Pick<FundState, "id" | "name" | "style" | "allocation">> = [
  {
    id: "ai-growth",
    name: "Aurora Growth",
    style: "进取成长",
    allocation: { stock: 68, bond: 16, commodity: 8, cash: 8 },
  },
  {
    id: "ai-income",
    name: "Harbor Income",
    style: "稳健收益",
    allocation: { stock: 22, bond: 60, commodity: 6, cash: 12 },
  },
  {
    id: "ai-balanced",
    name: "Northstar Mix",
    style: "均衡配置",
    allocation: { stock: 42, bond: 34, commodity: 10, cash: 14 },
  },
  {
    id: "ai-macro",
    name: "Macro Pulse",
    style: "宏观择时",
    allocation: { stock: 52, bond: 22, commodity: 12, cash: 14 },
  },
  {
    id: "ai-cash",
    name: "Reserve Alpha",
    style: "防守现金",
    allocation: { stock: 16, bond: 23, commodity: 6, cash: 55 },
  },
];

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const pickRandom = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const roundAllocation = (allocation: Allocation): Allocation => ({
  stock: Number(allocation.stock.toFixed(1)),
  bond: Number(allocation.bond.toFixed(1)),
  commodity: Number(allocation.commodity.toFixed(1)),
  cash: Number(allocation.cash.toFixed(1)),
});

const normalizeAllocation = (allocation: Allocation): Allocation => {
  const stock = Math.max(0, allocation.stock);
  const bond = Math.max(0, allocation.bond);
  const commodity = Math.max(0, allocation.commodity ?? 0);
  const cash = Math.max(0, allocation.cash);
  const total = stock + bond + commodity + cash;

  if (total <= 0) {
    return { stock: 0, bond: 0, commodity: 0, cash: 100 };
  }

  const normalizedStock = (stock / total) * 100;
  const normalizedBond = (bond / total) * 100;
  const normalizedCommodity = (commodity / total) * 100;
  const normalizedCash = Math.max(0, 100 - normalizedStock - normalizedBond - normalizedCommodity);

  return roundAllocation({
    stock: normalizedStock,
    bond: normalizedBond,
    commodity: normalizedCommodity,
    cash: normalizedCash,
  });
};

export const clampAllocation = (allocation: Allocation): Allocation => ({
  stock: clamp(allocation.stock, 0, 100),
  bond: clamp(allocation.bond, 0, 100),
  commodity: clamp(allocation.commodity ?? 0, 0, 100),
  cash: clamp(allocation.cash, 0, 100),
});

export const rebalanceToHundred = (allocation: Allocation): Allocation => {
  const normalized = normalizeAllocation(allocation);
  const difference = Number(
    (100 - normalized.stock - normalized.bond - normalized.commodity - normalized.cash).toFixed(1),
  );

  if (Math.abs(difference) > 0) {
    normalized.cash = Number((normalized.cash + difference).toFixed(1));
  }

  return normalized;
};

export const getAllocationTotal = (allocation: Allocation) =>
  Number((allocation.stock + allocation.bond + (allocation.commodity ?? 0) + allocation.cash).toFixed(1));

export const isAllocationValid = (allocation: Allocation) =>
  Math.abs(getAllocationTotal(allocation) - 100) <= 0.1;

export const getFundTypeById = (id: string): FundType | undefined =>
  FUND_TYPES.find((fundType) => fundType.id === id);

export const getMarketRegimeById = (id: string): MarketRegime | undefined =>
  MARKET_REGIMES.find((regime) => regime.id === id);

const createMarketRegimeHistoryRecord = (
  day: number,
  regime: MarketRegime,
): MarketRegimeHistoryRecord => ({
  day,
  regimeId: regime.id,
  regimeName: regime.name,
});

const createFallbackMarketRegimeHistory = (
  currentDay: number,
  regime: MarketRegime,
) =>
  Array.from({ length: Math.max(1, Math.min(currentDay, TOTAL_TRADING_DAYS)) }, (_, index) =>
    createMarketRegimeHistoryRecord(index + 1, regime),
  );

export const getRegimeDuration = (
  history: MarketRegimeHistoryRecord[],
  regimeId: string,
) => {
  let duration = 0;

  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index].regimeId !== regimeId) {
      break;
    }

    duration += 1;
  }

  return duration;
};

export const generateNextMarketRegime = (
  currentRegime: MarketRegime,
  history: MarketRegimeHistoryRecord[],
) => {
  const currentDuration = getRegimeDuration(history, currentRegime.id);
  const switchProbability = currentDuration >= 5 ? 0.6 : 0.3;
  const shouldSwitch = Math.random() < switchProbability;

  if (!shouldSwitch) {
    return currentRegime;
  }

  return pickRandom(MARKET_REGIMES.filter((regime) => regime.id !== currentRegime.id));
};

const REGIME_NEWS_WEIGHTS: Record<string, Record<string, number>> = {
  riskOn: {
    "earnings-beat": 4,
    "strong-data": 3,
    "calm-market": 2,
  },
  inflationPressure: {
    "cpi-hot": 4,
    "strong-data": 2,
    "calm-market": 2,
  },
  policyEasing: {
    "rate-cut": 4,
    "calm-market": 2,
    "earnings-beat": 2,
  },
  creditStress: {
    "credit-risk": 4,
    geopolitics: 3,
    "cpi-hot": 2,
  },
  recessionFear: {
    geopolitics: 3,
    "credit-risk": 3,
    "rate-cut": 2,
  },
};

const weightedNewsTemplate = (regime: MarketRegime) => {
  const weights = REGIME_NEWS_WEIGHTS[regime.id] ?? {};
  const weightedTemplates = NEWS_TEMPLATES.flatMap((template) =>
    Array.from({ length: weights[template.id] ?? 1 }, () => template),
  );

  return pickRandom(weightedTemplates);
};

export const generateNewsEventByRegime = (regime: MarketRegime): NewsEvent => {
  const template = weightedNewsTemplate(regime);

  return {
    ...template,
    stockReturn: randomBetween(template.stockRange[0], template.stockRange[1]),
    bondReturn: randomBetween(template.bondRange[0], template.bondRange[1]),
    commodityReturn: randomBetween(template.commodityRange[0], template.commodityRange[1]),
  };
};

export const generateNewsEvent = () => generateNewsEventByRegime(STABLE_MARKET_REGIME);

export const applyMarketRegimeModifier = (
  newsEvent: NewsEvent,
  marketRegime: MarketRegime,
): NewsEvent => ({
  ...newsEvent,
  stockReturn: newsEvent.stockReturn + marketRegime.equityReturnModifier,
  bondReturn: newsEvent.bondReturn + marketRegime.bondReturnModifier,
  commodityReturn: newsEvent.commodityReturn + marketRegime.commodityReturnModifier,
});

const directionFromRange = ([min, max]: [number, number]): MarketView => {
  const neutralBand = 0.003;

  if (Math.abs(min) <= neutralBand && Math.abs(max) <= neutralBand) {
    return "neutral";
  }

  if (min >= 0 && max > neutralBand) {
    return "bullish";
  }

  if (max <= 0 && min < -neutralBand) {
    return "bearish";
  }

  return "neutral";
};

export const deriveMarketDirectionFromNews = (newsEvent: NewsEvent) => ({
  equityDirection: directionFromRange(newsEvent.stockRange),
  bondDirection: directionFromRange(newsEvent.bondRange),
});

export const getAccuracyProbabilityByRating = (rating: AnalystRating) =>
  RATING_ACCURACY_PROBABILITY[rating] ?? RATING_ACCURACY_PROBABILITY.unknown;

const alternativeViews = (direction: MarketView): MarketView[] =>
  (["bullish", "neutral", "bearish"] as MarketView[]).filter((view) => view !== direction);

export const generateViewByAccuracy = (direction: MarketView, isAccurate: boolean): MarketView =>
  isAccurate ? direction : pickRandom(alternativeViews(direction));

const getReportConfidenceByRating = (rating: AnalystRating) => {
  const [min, max] = RATING_CONFIDENCE_RANGE[rating] ?? RATING_CONFIDENCE_RANGE.unknown;

  return Math.round(randomBetween(min, max));
};

const getAccuracyTagByRating = (rating: AnalystRating): AccuracyTag =>
  pickRandom(RATING_ACCURACY_TAGS[rating] ?? RATING_ACCURACY_TAGS.unknown);

const getAnalystRatingFromPerformance = (
  analystType: AnalystType,
  analystPerformance: AnalystPerformance[] = [],
) => analystPerformance.find((analyst) => analyst.analystType === analystType)?.rating ?? "unknown";

const viewText: Record<MarketView, string> = {
  bullish: "看多",
  neutral: "中性",
  bearish: "看空",
};

const analystFullLabels: Record<AnalystType, string> = {
  macro: "宏观研究员",
  equity: "权益研究员",
  fixedIncome: "固收研究员",
  risk: "风险研究员",
};

const createReportNarrative = ({
  analystType,
  equityView,
  bondView,
}: {
  analystType: AnalystType;
  equityView: MarketView;
  bondView: MarketView;
}) => {
  const analystName = analystFullLabels[analystType];

  return {
    title: `${analystName}更新市场观点`,
    summary: `${analystName}认为，股票观点为${viewText[equityView]}，债券观点为${viewText[bondView]}。该判断来自内部研究框架，仍需结合当日新闻和组合风险约束使用。`,
  };
};

export const generateResearchReport = (
  newsEvent: NewsEvent,
  analystPerformance: AnalystPerformance[] = [],
): ResearchReport => {
  const analystType = pickRandom(ANALYST_TYPES);
  const templates = RESEARCH_REPORT_TEMPLATES.filter((template) => template.analystType === analystType);
  const template = pickRandom(templates.length > 0 ? templates : RESEARCH_REPORT_TEMPLATES);
  const rating = getAnalystRatingFromPerformance(analystType, analystPerformance);
  const accuracyProbability = getAccuracyProbabilityByRating(rating);
  const isAccurate = Math.random() < accuracyProbability;
  const { equityDirection, bondDirection } = deriveMarketDirectionFromNews(newsEvent);
  const missesEquity = isAccurate ? false : Math.random() < 0.67;
  const missesBond = isAccurate ? false : !missesEquity || Math.random() < 0.5;
  const equityView = generateViewByAccuracy(equityDirection, !missesEquity);
  const bondView = generateViewByAccuracy(bondDirection, !missesBond);
  const narrative = createReportNarrative({ analystType, equityView, bondView });

  return {
    id: `${template.id}-${Date.now()}-${Math.floor(Math.random() * 10_000)}`,
    analystType,
    title: narrative.title,
    summary: narrative.summary,
    equityView,
    bondView,
    confidence: getReportConfidenceByRating(rating),
    accuracyTag: getAccuracyTagByRating(rating),
  };
};

const isViewCorrect = (view: MarketView, actualReturn: number, neutralBand: number) => {
  if (view === "bullish") {
    return actualReturn > 0;
  }

  if (view === "bearish") {
    return actualReturn < 0;
  }

  return actualReturn >= -neutralBand && actualReturn <= neutralBand;
};

export const evaluateResearchAccuracy = ({
  currentDay,
  currentResearchReport,
  actualEquityReturn,
  actualBondReturn,
}: {
  currentDay: number;
  currentResearchReport: ResearchReport;
  actualEquityReturn: number;
  actualBondReturn: number;
}): ResearchAccuracyRecord => {
  const equityCorrect = isViewCorrect(currentResearchReport.equityView, actualEquityReturn, 0.005);
  const bondCorrect = isViewCorrect(currentResearchReport.bondView, actualBondReturn, 0.003);

  return {
    day: currentDay,
    reportId: currentResearchReport.id,
    analystType: currentResearchReport.analystType,
    equityView: currentResearchReport.equityView,
    bondView: currentResearchReport.bondView,
    actualEquityReturn,
    actualBondReturn,
    equityCorrect,
    bondCorrect,
    overallCorrect: equityCorrect && bondCorrect,
  };
};

export const getResearchAccuracyStats = (records: ResearchAccuracyRecord[]) => {
  const total = records.length;
  const overallHits = records.filter((record) => record.overallCorrect).length;
  const equityHits = records.filter((record) => record.equityCorrect).length;
  const bondHits = records.filter((record) => record.bondCorrect).length;

  return {
    total,
    overallAccuracy: total > 0 ? overallHits / total : 0,
    equityAccuracy: total > 0 ? equityHits / total : 0,
    bondAccuracy: total > 0 ? bondHits / total : 0,
    latest: records[records.length - 1],
    recent: records.slice(-5).reverse(),
  };
};

const getAnalystRating = (totalReports: number, overallAccuracy: number): AnalystRating => {
  if (totalReports < 3) {
    return "unknown";
  }

  if (overallAccuracy >= 0.75) {
    return "elite";
  }

  if (overallAccuracy >= 0.6) {
    return "reliable";
  }

  if (overallAccuracy >= 0.45) {
    return "average";
  }

  return "unreliable";
};

export const calculateAnalystPerformance = (
  researchAccuracyRecords: ResearchAccuracyRecord[],
): AnalystPerformance[] =>
  ANALYST_TYPES.map((analystType) => {
    const records = researchAccuracyRecords.filter((record) => record.analystType === analystType);
    const totalReports = records.length;
    const overallHits = records.filter((record) => record.overallCorrect).length;
    const equityHits = records.filter((record) => record.equityCorrect).length;
    const bondHits = records.filter((record) => record.bondCorrect).length;
    const overallAccuracy = totalReports > 0 ? overallHits / totalReports : 0;
    const rating = getAnalystRating(totalReports, overallAccuracy);

    return {
      analystType,
      totalReports,
      overallAccuracy,
      equityAccuracy: totalReports > 0 ? equityHits / totalReports : 0,
      bondAccuracy: totalReports > 0 ? bondHits / totalReports : 0,
      rating,
      summary: ANALYST_RATING_SUMMARIES[rating],
    };
  });

export const createInitialAnalystPerformance = () => calculateAnalystPerformance([]);

export const getAnalystPerformanceLeaders = (performance: AnalystPerformance[]) => {
  const eligible = performance.filter((analyst) => analyst.totalReports >= 3);

  if (eligible.length === 0) {
    return {
      best: null,
      worst: null,
    };
  }

  return {
    best: [...eligible].sort((a, b) => b.overallAccuracy - a.overallAccuracy)[0],
    worst: [...eligible].sort((a, b) => a.overallAccuracy - b.overallAccuracy)[0],
  };
};

export const getMarketRegimeSummary = (history: MarketRegimeHistoryRecord[]) => {
  const counts = history.reduce<Record<string, number>>((accumulator, record) => {
    accumulator[record.regimeId] = (accumulator[record.regimeId] ?? 0) + 1;

    return accumulator;
  }, {});
  const mostFrequentId = Object.entries(counts).sort(([, a], [, b]) => b - a)[0]?.[0];
  const mostFrequentRegime = mostFrequentId ? getMarketRegimeById(mostFrequentId) : undefined;
  const lastRecord = history[history.length - 1];
  const lastRegime = lastRecord ? getMarketRegimeById(lastRecord.regimeId) : undefined;
  const highVolatilityDays = history.filter(
    (record) => getMarketRegimeById(record.regimeId)?.volatilityLevel === "high",
  ).length;

  return {
    mostFrequentRegime: mostFrequentRegime
      ? {
          regime: mostFrequentRegime,
          days: counts[mostFrequentRegime.id] ?? 0,
        }
      : null,
    highVolatilityDays,
    lastRegime: lastRegime ?? null,
  };
};

export const calculateDailyReturn = (
  allocation: Allocation,
  stockReturn: number,
  bondReturn: number,
  commodityReturn: number,
  cashReturn = CASH_DAILY_RETURN,
) =>
  (allocation.stock / 100) * stockReturn +
  (allocation.bond / 100) * bondReturn +
  ((allocation.commodity ?? 0) / 100) * commodityReturn +
  (allocation.cash / 100) * cashReturn;

const allocationToWeight = (value: number) => (value > 1 ? value / 100 : value);

export const calculateAssetAttribution = ({
  currentDay,
  allocation,
  equityReturn,
  bondReturn,
  commodityReturn,
  cashReturn,
}: {
  currentDay: number;
  allocation: Allocation;
  equityReturn: number;
  bondReturn: number;
  commodityReturn: number;
  cashReturn: number;
}): AssetAttributionRecord => {
  const equityAllocation = allocationToWeight(allocation.stock);
  const bondAllocation = allocationToWeight(allocation.bond);
  const commodityAllocation = allocationToWeight(allocation.commodity ?? 0);
  const cashAllocation = allocationToWeight(allocation.cash);
  const equityContribution = equityAllocation * equityReturn;
  const bondContribution = bondAllocation * bondReturn;
  const commodityContribution = commodityAllocation * commodityReturn;
  const cashContribution = cashAllocation * cashReturn;

  return {
    day: currentDay,
    equityAllocation,
    bondAllocation,
    commodityAllocation,
    cashAllocation,
    equityReturn,
    bondReturn,
    commodityReturn,
    cashReturn,
    equityContribution,
    bondContribution,
    commodityContribution,
    cashContribution,
    totalPortfolioReturn: equityContribution + bondContribution + commodityContribution + cashContribution,
  };
};

const ASSET_ATTRIBUTION_LABELS = {
  equityContribution: "股票",
  bondContribution: "债券",
  commodityContribution: "商品",
  cashContribution: "现金",
} as const;

export const getAssetAttributionStats = (records: AssetAttributionRecord[]) => {
  const latest = records[records.length - 1];
  const cumulative = records.reduce(
    (accumulator, record) => ({
      equityContribution: accumulator.equityContribution + record.equityContribution,
      bondContribution: accumulator.bondContribution + record.bondContribution,
      commodityContribution: accumulator.commodityContribution + record.commodityContribution,
      cashContribution: accumulator.cashContribution + record.cashContribution,
    }),
    {
      equityContribution: 0,
      bondContribution: 0,
      commodityContribution: 0,
      cashContribution: 0,
    },
  );
  const ranked = Object.entries(cumulative)
    .map(([key, value]) => ({
      key: key as keyof typeof cumulative,
      label: ASSET_ATTRIBUTION_LABELS[key as keyof typeof ASSET_ATTRIBUTION_LABELS],
      value,
    }))
    .sort((a, b) => b.value - a.value);

  return {
    total: records.length,
    latest,
    cumulative,
    maxPositiveAsset: ranked[0],
    maxNegativeAsset: ranked[ranked.length - 1],
  };
};

const RISK_WEIGHTS: Record<RiskSource, number> = {
  equity: 1,
  bond: 0.45,
  commodity: 0.8,
  cash: 0.05,
};

const RISK_SOURCE_LABELS: Record<RiskSource, string> = {
  equity: "股票",
  bond: "债券",
  commodity: "商品",
  cash: "现金",
};

const getRiskLevelFromScore = (totalRiskScore: number): RiskLevel => {
  if (totalRiskScore < 0.3) {
    return "low";
  }

  if (totalRiskScore < 0.55) {
    return "medium";
  }

  if (totalRiskScore < 0.75) {
    return "high";
  }

  return "extreme";
};

export const calculateRiskAttribution = ({
  currentDay,
  allocation,
}: {
  currentDay: number;
  allocation: Allocation;
}): RiskAttributionSnapshot => {
  const equityRiskContribution = allocationToWeight(allocation.stock) * RISK_WEIGHTS.equity;
  const bondRiskContribution = allocationToWeight(allocation.bond) * RISK_WEIGHTS.bond;
  const commodityRiskContribution = allocationToWeight(allocation.commodity ?? 0) * RISK_WEIGHTS.commodity;
  const cashRiskContribution = allocationToWeight(allocation.cash) * RISK_WEIGHTS.cash;
  const totalRiskScore =
    equityRiskContribution + bondRiskContribution + commodityRiskContribution + cashRiskContribution;
  const equityRiskShare = totalRiskScore > 0 ? equityRiskContribution / totalRiskScore : 0;
  const bondRiskShare = totalRiskScore > 0 ? bondRiskContribution / totalRiskScore : 0;
  const commodityRiskShare = totalRiskScore > 0 ? commodityRiskContribution / totalRiskScore : 0;
  const cashRiskShare = totalRiskScore > 0 ? cashRiskContribution / totalRiskScore : 0;
  const rankedSources: Array<{ source: RiskSource; share: number }> = [
    { source: "equity", share: equityRiskShare },
    { source: "bond", share: bondRiskShare },
    { source: "commodity", share: commodityRiskShare },
    { source: "cash", share: cashRiskShare },
  ];
  rankedSources.sort((a, b) => b.share - a.share);

  return {
    day: currentDay,
    equityRiskContribution,
    bondRiskContribution,
    commodityRiskContribution,
    cashRiskContribution,
    equityRiskShare,
    bondRiskShare,
    commodityRiskShare,
    cashRiskShare,
    totalRiskScore,
    largestRiskSource: totalRiskScore > 0 ? rankedSources[0].source : null,
    concentrationWarning: rankedSources.some((source) => source.share > 0.65),
    riskLevel: getRiskLevelFromScore(totalRiskScore),
  };
};

export const getRiskAttributionStats = (history: RiskAttributionSnapshot[]) => {
  const latest = history[history.length - 1];

  return {
    total: history.length,
    latest,
    concentrationDays: history.filter((snapshot) => snapshot.concentrationWarning).length,
    extremeRiskDays: history.filter((snapshot) => snapshot.riskLevel === "extreme").length,
    labels: RISK_SOURCE_LABELS,
  };
};

export const createSeasonEventLog = ({
  currentDay,
  currentMarketRegime,
  currentNewsEvent,
  currentResearchReport,
  allocation,
  assetReturns,
  portfolioReturn,
  updatedPortfolioValue,
  updatedCumulativeReturn,
  updatedMaxDrawdown,
  investorConfidenceBefore,
  investorConfidenceAfter,
  fundAumBefore,
  fundAumAfter,
  lastAumFlow,
  lastAumFlowRate,
  rankingBefore,
  rankingAfter,
  committeeComment,
  committeeStatus,
  latestRiskAttributionSnapshot,
  isLiquidationEvent,
}: {
  currentDay: number;
  currentMarketRegime: MarketRegime;
  currentNewsEvent: NewsEvent;
  currentResearchReport: ResearchReport;
  allocation: Allocation;
  assetReturns: {
    equityReturn: number;
    bondReturn: number;
    commodityReturn: number;
    cashReturn: number;
  };
  portfolioReturn: number;
  updatedPortfolioValue: number;
  updatedCumulativeReturn: number;
  updatedMaxDrawdown: number;
  investorConfidenceBefore: number;
  investorConfidenceAfter: number;
  fundAumBefore: number;
  fundAumAfter: number;
  lastAumFlow: number;
  lastAumFlowRate: number;
  rankingBefore: number | null;
  rankingAfter: number | null;
  committeeComment?: string;
  committeeStatus?: CommitteeStatus;
  latestRiskAttributionSnapshot?: RiskAttributionSnapshot;
  isLiquidationEvent: boolean;
}): SeasonEventLog => ({
  day: currentDay,
  marketRegimeName: currentMarketRegime.name,
  newsTitle: currentNewsEvent.title,
  researchReportTitle: currentResearchReport.title,
  equityAllocation: allocation.stock,
  bondAllocation: allocation.bond,
  commodityAllocation: allocation.commodity ?? 0,
  cashAllocation: allocation.cash,
  equityReturn: assetReturns.equityReturn,
  bondReturn: assetReturns.bondReturn,
  commodityReturn: assetReturns.commodityReturn,
  cashReturn: assetReturns.cashReturn,
  portfolioReturn,
  portfolioValue: updatedPortfolioValue,
  cumulativeReturn: updatedCumulativeReturn,
  maxDrawdown: updatedMaxDrawdown,
  investorConfidenceBefore,
  investorConfidenceAfter,
  confidenceChange: investorConfidenceAfter - investorConfidenceBefore,
  fundAumBefore,
  fundAumAfter,
  aumFlow: lastAumFlow,
  aumFlowRate: lastAumFlowRate,
  rankingBefore,
  rankingAfter,
  committeeComment,
  committeeStatus,
  riskLevel: latestRiskAttributionSnapshot?.riskLevel ?? null,
  largestRiskSource: latestRiskAttributionSnapshot?.largestRiskSource ?? null,
  isLiquidationEvent,
});

export const getSeasonEventLogStats = (logs: SeasonEventLog[]) => {
  const sortedLogs = [...logs].sort((a, b) => a.day - b.day);
  const largestGain = sortedLogs.reduce<SeasonEventLog | null>(
    (best, log) => (!best || log.portfolioReturn > best.portfolioReturn ? log : best),
    null,
  );
  const largestLoss = sortedLogs.reduce<SeasonEventLog | null>(
    (worst, log) => (!worst || log.portfolioReturn < worst.portfolioReturn ? log : worst),
    null,
  );
  const largestConfidenceDrop = sortedLogs.reduce<SeasonEventLog | null>(
    (worst, log) => (!worst || log.confidenceChange < worst.confidenceChange ? log : worst),
    null,
  );
  const liquidationLog = sortedLogs.find((log) => log.isLiquidationEvent) ?? null;

  return {
    total: sortedLogs.length,
    largestGain,
    largestLoss,
    largestConfidenceDrop,
    liquidationLog,
    recentLogs: sortedLogs.slice(-5).reverse(),
  };
};

const KEY_TURNING_POINT_PRIORITY: Record<KeyTurningPointType, number> = {
  liquidation: 0,
  worst_return_day: 1,
  committee_warning: 2,
  confidence_drop: 3,
  aum_outflow: 4,
  risk_spike: 5,
  best_return_day: 6,
  ranking_drop: 7,
  ranking_improvement: 8,
};

const TURNING_POINT_RISK_SOURCE_LABELS: Record<RiskSource, string> = {
  equity: "股票",
  bond: "债券",
  commodity: "商品",
  cash: "现金",
};

const formatTurningPointPercent = (value: number) => {
  const formatted = `${(value * 100).toFixed(2)}%`;

  return value > 0 ? `+${formatted}` : formatted;
};

const formatTurningPointMoney = (value: number) =>
  new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 0,
  }).format(value);

const createKeyTurningPoint = ({
  type,
  day,
  title,
  description,
  severity,
}: {
  type: KeyTurningPointType;
  day: number;
  title: string;
  description: string;
  severity: KeyTurningPointSeverity;
}): KeyTurningPoint => ({
  id: `${type}-${day}`,
  type,
  day,
  title,
  description,
  severity,
});

const firstRankingMove = (
  logs: SeasonEventLog[],
  predicate: (rankingBefore: number, rankingAfter: number) => boolean,
) =>
  logs.find(
    (log) =>
      typeof log.rankingBefore === "number" &&
      typeof log.rankingAfter === "number" &&
      predicate(log.rankingBefore, log.rankingAfter),
  );

const limitKeyTurningPoints = (points: KeyTurningPoint[]) => {
  const dayCounts = new Map<number, number>();

  return [...points]
    .sort(
      (a, b) =>
        KEY_TURNING_POINT_PRIORITY[a.type] - KEY_TURNING_POINT_PRIORITY[b.type] ||
        a.day - b.day,
    )
    .filter((point) => {
      const currentCount = dayCounts.get(point.day) ?? 0;

      if (currentCount >= 2) {
        return false;
      }

      dayCounts.set(point.day, currentCount + 1);
      return true;
    })
    .slice(0, 5);
};

export const calculateKeyTurningPoints = (seasonEventLogs: SeasonEventLog[]): KeyTurningPoint[] => {
  const logs = [...seasonEventLogs].sort((a, b) => a.day - b.day);

  if (logs.length === 0) {
    return [];
  }

  const points: KeyTurningPoint[] = [];
  const bestReturnDay = logs.reduce<SeasonEventLog | null>(
    (best, log) => (!best || log.portfolioReturn > best.portfolioReturn ? log : best),
    null,
  );
  const worstReturnDay = logs.reduce<SeasonEventLog | null>(
    (worst, log) => (!worst || log.portfolioReturn < worst.portfolioReturn ? log : worst),
    null,
  );
  const confidenceDropDay = logs.reduce<SeasonEventLog | null>(
    (worst, log) => (!worst || log.confidenceChange < worst.confidenceChange ? log : worst),
    null,
  );
  const aumOutflowDay = logs.reduce<SeasonEventLog | null>(
    (worst, log) => (!worst || log.aumFlow < worst.aumFlow ? log : worst),
    null,
  );
  const committeeWarningDay = logs.find(
    (log) => log.committeeStatus === "warning" || log.committeeStatus === "critical",
  );
  const liquidationDay = logs.find((log) => log.isLiquidationEvent);
  const riskSpikeDay = logs.find((log) => log.riskLevel === "extreme");
  const rankingDropDay = firstRankingMove(
    logs,
    (rankingBefore, rankingAfter) => rankingAfter - rankingBefore >= 2,
  );
  const rankingImprovementDay = firstRankingMove(
    logs,
    (rankingBefore, rankingAfter) => rankingBefore - rankingAfter >= 2,
  );

  if (bestReturnDay && bestReturnDay.portfolioReturn > 0) {
    points.push(
      createKeyTurningPoint({
        type: "best_return_day",
        day: bestReturnDay.day,
        title: "最强反弹日",
        description: `Day ${bestReturnDay.day} 组合单日收益达到 ${formatTurningPointPercent(
          bestReturnDay.portfolioReturn,
        )}，是本赛季表现最强的一天，主要发生在 ${bestReturnDay.marketRegimeName} 市场环境下。`,
        severity: "positive",
      }),
    );
  }

  if (worstReturnDay && worstReturnDay.portfolioReturn < 0) {
    points.push(
      createKeyTurningPoint({
        type: "worst_return_day",
        day: worstReturnDay.day,
        title: "最大回撤冲击",
        description: `Day ${worstReturnDay.day} 组合单日亏损 ${formatTurningPointPercent(
          worstReturnDay.portfolioReturn,
        )}，对累计收益和投资人信心造成明显压力。`,
        severity: "critical",
      }),
    );
  }

  if (confidenceDropDay && confidenceDropDay.confidenceChange < 0) {
    points.push(
      createKeyTurningPoint({
        type: "confidence_drop",
        day: confidenceDropDay.day,
        title: "投资人信心明显下降",
        description: `Day ${confidenceDropDay.day} 投资人信心单日下降 ${Math.abs(
          confidenceDropDay.confidenceChange,
        )} 点，反映市场表现或风险控制对投资人情绪形成冲击。`,
        severity: "warning",
      }),
    );
  }

  if (aumOutflowDay && aumOutflowDay.aumFlow < 0) {
    points.push(
      createKeyTurningPoint({
        type: "aum_outflow",
        day: aumOutflowDay.day,
        title: "最大赎回压力日",
        description: `Day ${aumOutflowDay.day} 基金出现本赛季最大单日资金流出，流出金额为 ${formatTurningPointMoney(
          Math.abs(aumOutflowDay.aumFlow),
        )}，显示投资人赎回压力上升。`,
        severity: "warning",
      }),
    );
  }

  if (committeeWarningDay) {
    points.push(
      createKeyTurningPoint({
        type: "committee_warning",
        day: committeeWarningDay.day,
        title: "投资委员会风险提示",
        description: `Day ${committeeWarningDay.day} 投资委员会发出风险提示，指出组合存在收益、回撤或投资人信心方面的压力。`,
        severity: committeeWarningDay.committeeStatus === "critical" ? "critical" : "warning",
      }),
    );
  }

  if (liquidationDay) {
    points.push(
      createKeyTurningPoint({
        type: "liquidation",
        day: liquidationDay.day,
        title: "基金被迫清盘",
        description: `Day ${liquidationDay.day} 投资人信心跌破最低安全线，基金被迫提前结束运作。`,
        severity: "critical",
      }),
    );
  }

  if (riskSpikeDay) {
    const riskSource = riskSpikeDay.largestRiskSource
      ? TURNING_POINT_RISK_SOURCE_LABELS[riskSpikeDay.largestRiskSource]
      : "暂无";

    points.push(
      createKeyTurningPoint({
        type: "risk_spike",
        day: riskSpikeDay.day,
        title: "组合风险升至极高水平",
        description: `Day ${riskSpikeDay.day} 组合风险等级升至极高，最大风险来源为 ${riskSource}，需要关注集中暴露和回撤风险。`,
        severity: "warning",
      }),
    );
  }

  if (rankingDropDay && rankingDropDay.rankingBefore && rankingDropDay.rankingAfter) {
    points.push(
      createKeyTurningPoint({
        type: "ranking_drop",
        day: rankingDropDay.day,
        title: "排名明显下滑",
        description: `Day ${rankingDropDay.day} 基金排名从第 ${rankingDropDay.rankingBefore} 名下滑至第 ${rankingDropDay.rankingAfter} 名，竞争表现明显转弱。`,
        severity: "warning",
      }),
    );
  }

  if (rankingImprovementDay && rankingImprovementDay.rankingBefore && rankingImprovementDay.rankingAfter) {
    points.push(
      createKeyTurningPoint({
        type: "ranking_improvement",
        day: rankingImprovementDay.day,
        title: "排名明显改善",
        description: `Day ${rankingImprovementDay.day} 基金排名从第 ${rankingImprovementDay.rankingBefore} 名提升至第 ${rankingImprovementDay.rankingAfter} 名，阶段性表现超过多数竞争基金。`,
        severity: "positive",
      }),
    );
  }

  return limitKeyTurningPoints(points);
};

const getReturnScore = (cumulativeReturn: number, returnTarget: number) => {
  if (cumulativeReturn >= returnTarget) {
    return 30;
  }

  if (cumulativeReturn >= returnTarget * 0.75) {
    return 24;
  }

  if (cumulativeReturn >= returnTarget * 0.5) {
    return 18;
  }

  if (cumulativeReturn >= 0) {
    return 12;
  }

  return 5;
};

const getRiskScore = (maxDrawdown: number, maxDrawdownLimit: number) => {
  const signedDrawdown = maxDrawdown > 0 ? -maxDrawdown : maxDrawdown;

  if (signedDrawdown >= maxDrawdownLimit * 0.5) {
    return 25;
  }

  if (signedDrawdown >= maxDrawdownLimit) {
    return 20;
  }

  if (signedDrawdown >= maxDrawdownLimit * 1.5) {
    return 12;
  }

  return 5;
};

const getConfidenceScore = (investorConfidence: number) => {
  if (investorConfidence >= 80) {
    return 20;
  }

  if (investorConfidence >= 60) {
    return 16;
  }

  if (investorConfidence >= 40) {
    return 10;
  }

  if (investorConfidence >= 20) {
    return 5;
  }

  return 0;
};

const getAumScore = (fundAum: number) => {
  if (fundAum >= 1_100_000) {
    return 10;
  }

  if (fundAum >= INITIAL_CAPITAL) {
    return 8;
  }

  if (fundAum >= 900_000) {
    return 5;
  }

  return 2;
};

const getRankingScore = (finalRanking: number) => {
  if (finalRanking === 1) {
    return 15;
  }

  if (finalRanking === 2) {
    return 12;
  }

  if (finalRanking === 3) {
    return 9;
  }

  if (finalRanking === 4) {
    return 6;
  }

  return 3;
};

const getFundManagerScoreSummary = (totalScore: number) => {
  if (totalScore >= 90) {
    return {
      grade: "S" as const,
      title: "顶级基金经理",
      summary: "收益表现、风险控制和投资人信心均处于优秀水平，具备稳定管理多资产基金的能力。",
    };
  }

  if (totalScore >= 80) {
    return {
      grade: "A" as const,
      title: "优秀基金经理",
      summary: "整体表现优秀，能够较好平衡收益目标和风险约束。",
    };
  }

  if (totalScore >= 70) {
    return {
      grade: "B" as const,
      title: "稳健基金经理",
      summary: "表现较为稳健，但仍有部分维度存在提升空间。",
    };
  }

  if (totalScore >= 60) {
    return {
      grade: "C" as const,
      title: "合格基金经理",
      summary: "基本完成管理任务，但收益、风险或投资人信心中至少存在明显短板。",
    };
  }

  if (totalScore >= 50) {
    return {
      grade: "D" as const,
      title: "承压基金经理",
      summary: "管理表现承压，基金运营质量偏弱，需要改善风险控制和资产配置能力。",
    };
  }

  return {
    grade: "F" as const,
    title: "失败基金经理",
    summary: "基金表现明显不达标，投资人信心和风险控制均面临较大问题。",
  };
};

export const calculateFundManagerScore = ({
  cumulativeReturn,
  maxDrawdown,
  investorConfidence,
  fundAum,
  selectedFundType,
  finalRanking,
  isLiquidated,
}: {
  cumulativeReturn: number;
  maxDrawdown: number;
  investorConfidence: number;
  fundAum: number;
  selectedFundType: FundType;
  finalRanking: number;
  isLiquidated: boolean;
}): FundManagerScore => {
  const returnScore = getReturnScore(cumulativeReturn, selectedFundType.returnTarget);
  const riskScore = getRiskScore(maxDrawdown, selectedFundType.maxDrawdownLimit);
  const confidenceScore = getConfidenceScore(investorConfidence);
  const aumScore = getAumScore(fundAum);
  const rankingScore = getRankingScore(finalRanking);
  const totalScore = returnScore + riskScore + confidenceScore + aumScore + rankingScore;
  const result = isLiquidated
    ? {
        grade: "F" as const,
        title: "被迫清盘经理",
        summary: "基金因投资人信心跌破最低安全线而被迫清盘，说明组合表现和投资人管理均出现严重问题。",
      }
    : getFundManagerScoreSummary(totalScore);

  return {
    totalScore,
    returnScore,
    riskScore,
    confidenceScore,
    aumScore,
    rankingScore,
    ...result,
  };
};

const createAchievement = (
  id: string,
  title: string,
  description: string,
  category: Achievement["category"],
  unlocked: boolean,
): Achievement => ({
  id,
  title,
  description,
  category,
  unlocked,
});

export const calculateAchievements = ({
  cumulativeReturn,
  maxDrawdown,
  investorConfidence,
  investorConfidenceHistory,
  fundAum,
  selectedFundType,
  finalRanking,
  isLiquidated,
  assetAttributionRecords,
  researchAccuracyRecords,
}: {
  cumulativeReturn: number;
  maxDrawdown: number;
  investorConfidence: number;
  investorConfidenceHistory: GameState["investorConfidenceHistory"];
  fundAum: number;
  selectedFundType: FundType;
  finalRanking: number;
  isLiquidated: boolean;
  assetAttributionRecords: AssetAttributionRecord[];
  researchAccuracyRecords: ResearchAccuracyRecord[];
}): Achievement[] => {
  const signedDrawdown = maxDrawdown > 0 ? -maxDrawdown : maxDrawdown;
  const drawdownWithinLimit = signedDrawdown >= selectedFundType.maxDrawdownLimit;
  const researchStats = getResearchAccuracyStats(researchAccuracyRecords);
  const confidenceRecovered =
    investorConfidenceHistory.some((record) => record.value < 40) && investorConfidence >= 60;
  const cumulativeContributions = assetAttributionRecords.reduce(
    (totals, record) => ({
      equity: totals.equity + record.equityContribution,
      bond: totals.bond + record.bondContribution,
      commodity: totals.commodity + record.commodityContribution,
      cash: totals.cash + record.cashContribution,
    }),
    {
      equity: 0,
      bond: 0,
      commodity: 0,
      cash: 0,
    },
  );
  const highestContribution = Math.max(
    cumulativeContributions.equity,
    cumulativeContributions.bond,
    cumulativeContributions.commodity,
    cumulativeContributions.cash,
  );

  return [
    createAchievement(
      "high_return_manager",
      "高收益经理",
      "最终累计收益率达到或超过基金收益目标。",
      "return",
      cumulativeReturn >= selectedFundType.returnTarget,
    ),
    createAchievement(
      "alpha_hunter",
      "Alpha 捕手",
      "最终收益率超过基金收益目标的 150%。",
      "return",
      cumulativeReturn >= selectedFundType.returnTarget * 1.5,
    ),
    createAchievement(
      "positive_return",
      "正收益守门员",
      "在赛季结束时保持正收益。",
      "return",
      cumulativeReturn > 0,
    ),
    createAchievement(
      "drawdown_controller",
      "回撤控制者",
      "最大回撤控制在基金类型允许范围内。",
      "risk",
      drawdownWithinLimit,
    ),
    createAchievement(
      "low_volatility_master",
      "低波动大师",
      "最大回撤不超过基金回撤限制的一半。",
      "risk",
      signedDrawdown >= selectedFundType.maxDrawdownLimit * 0.5,
    ),
    createAchievement(
      "investor_trust_builder",
      "投资人信任建设者",
      "最终投资人信心达到 80 或以上。",
      "investor",
      investorConfidence >= 80,
    ),
    createAchievement(
      "confidence_survivor",
      "信心修复者",
      "投资人信心曾低于 40，但最终恢复到 60 以上。",
      "investor",
      confidenceRecovered,
    ),
    createAchievement(
      "capital_inflow_winner",
      "资金流入赢家",
      "最终基金规模高于初始规模。",
      "aum",
      fundAum > INITIAL_CAPITAL,
    ),
    createAchievement(
      "aum_growth_star",
      "规模增长之星",
      "最终基金规模达到或超过 110 万。",
      "aum",
      fundAum >= 1_100_000,
    ),
    createAchievement(
      "league_winner",
      "排名冠军",
      "赛季结束时排名第一。",
      "ranking",
      finalRanking === 1,
    ),
    createAchievement(
      "podium_finish",
      "登上领奖台",
      "赛季结束时排名前三。",
      "ranking",
      finalRanking <= 3,
    ),
    createAchievement(
      "equity_driver",
      "权益进攻手",
      "股票累计收益贡献是四类资产中最高的正贡献。",
      "asset",
      cumulativeContributions.equity > 0 && cumulativeContributions.equity >= highestContribution,
    ),
    createAchievement(
      "bond_anchor",
      "债券压舱石",
      "债券累计收益贡献为正，且最大回撤未超标。",
      "asset",
      cumulativeContributions.bond > 0 && drawdownWithinLimit,
    ),
    createAchievement(
      "commodity_specialist",
      "商品交易专家",
      "商品累计收益贡献为四类资产中最高的正贡献。",
      "asset",
      cumulativeContributions.commodity > 0 && cumulativeContributions.commodity >= highestContribution,
    ),
    createAchievement(
      "cash_defender",
      "现金防守者",
      "现金累计贡献为正，且最终投资人信心不低于 60。",
      "asset",
      cumulativeContributions.cash > 0 && investorConfidence >= 60,
    ),
    createAchievement(
      "research_listener",
      "研究驱动型经理",
      "研究员报告整体命中率达到 60% 或以上。",
      "research",
      researchStats.total >= 5 && researchStats.overallAccuracy >= 0.6,
    ),
    createAchievement(
      "analyst_skeptic",
      "独立判断者",
      "研究员报告整体命中率低于 45%，但最终收益仍为正。",
      "research",
      researchStats.total >= 5 && researchStats.overallAccuracy < 0.45 && cumulativeReturn > 0,
    ),
    createAchievement(
      "liquidated_case",
      "清盘案例",
      "投资人信心跌破最低安全线，基金被迫清盘。",
      "failure",
      isLiquidated,
    ),
    createAchievement(
      "risk_warning_case",
      "风险警示案例",
      "最大回撤超过基金类型限制。",
      "failure",
      signedDrawdown < selectedFundType.maxDrawdownLimit,
    ),
    createAchievement(
      "investor_loss_case",
      "投资人流失案例",
      "最终基金规模低于 90 万。",
      "failure",
      fundAum < 900_000,
    ),
  ];
};

const createStrategyTag = (
  id: string,
  title: string,
  description: string,
  category: StrategyTag["category"],
): StrategyTag => ({
  id,
  title,
  description,
  category,
});

const getCumulativeAssetContributions = (records: AssetAttributionRecord[]) =>
  records.reduce(
    (totals, record) => ({
      equity: totals.equity + record.equityContribution,
      bond: totals.bond + record.bondContribution,
      commodity: totals.commodity + record.commodityContribution,
      cash: totals.cash + record.cashContribution,
    }),
    {
      equity: 0,
      bond: 0,
      commodity: 0,
      cash: 0,
    },
  );

const getRiskShareBySource = (snapshot: RiskAttributionSnapshot | undefined) => {
  if (!snapshot?.largestRiskSource) {
    return 0;
  }

  if (snapshot.largestRiskSource === "equity") {
    return snapshot.equityRiskShare;
  }

  if (snapshot.largestRiskSource === "bond") {
    return snapshot.bondRiskShare;
  }

  if (snapshot.largestRiskSource === "commodity") {
    return snapshot.commodityRiskShare;
  }

  return snapshot.cashRiskShare;
};

export const calculateStrategyTags = ({
  cumulativeReturn,
  maxDrawdown,
  selectedFundType,
  investorConfidence,
  fundAum,
  isLiquidated,
  currentDay,
  assetAttributionRecords,
  riskAttributionHistory,
  researchAccuracyRecords,
}: {
  cumulativeReturn: number;
  maxDrawdown: number;
  selectedFundType: FundType;
  investorConfidence: number;
  fundAum: number;
  isLiquidated: boolean;
  currentDay: number;
  assetAttributionRecords: AssetAttributionRecord[];
  riskAttributionHistory: RiskAttributionSnapshot[];
  researchAccuracyRecords: ResearchAccuracyRecord[];
}): StrategyTag[] => {
  const tags: StrategyTag[] = [];
  const signedDrawdown = maxDrawdown > 0 ? -maxDrawdown : maxDrawdown;
  const drawdownWithinLimit = signedDrawdown >= selectedFundType.maxDrawdownLimit;
  const latestRisk = riskAttributionHistory[riskAttributionHistory.length - 1];
  const latestRiskLevel = latestRisk?.riskLevel;
  const latestRiskIsHigh = latestRiskLevel === "high" || latestRiskLevel === "extreme";
  const latestRiskIsLow = latestRiskLevel === "low" || latestRiskLevel === "medium";
  const largestRiskShare = getRiskShareBySource(latestRisk);
  const contributions = getCumulativeAssetContributions(assetAttributionRecords);
  const highestContribution = Math.max(
    contributions.equity,
    contributions.bond,
    contributions.commodity,
    contributions.cash,
  );
  const researchStats = getResearchAccuracyStats(researchAccuracyRecords);

  if (cumulativeReturn >= selectedFundType.returnTarget && latestRiskIsHigh) {
    tags.push(
      createStrategyTag(
        "aggressive_winner",
        "进攻型赢家",
        "高收益目标下取得较强收益表现，同时承担较高风险。",
        "return",
      ),
    );
  }

  if (drawdownWithinLimit && latestRiskIsLow) {
    tags.push(
      createStrategyTag("defensive_operator", "防守型经理", "风险控制较好，组合整体波动较低。", "risk"),
    );
  }

  if (latestRisk && !latestRisk.concentrationWarning && largestRiskShare <= 0.5) {
    tags.push(
      createStrategyTag(
        "balanced_allocator",
        "均衡配置者",
        "股票、债券、商品和现金风险来源相对分散。",
        "allocation",
      ),
    );
  }

  if (latestRiskIsHigh && cumulativeReturn < selectedFundType.returnTarget * 0.5) {
    tags.push(
      createStrategyTag("high_risk_low_return", "高风险低回报", "组合承担了较高风险，但没有获得匹配收益。", "risk"),
    );
  }

  if (signedDrawdown < selectedFundType.maxDrawdownLimit) {
    tags.push(
      createStrategyTag("drawdown_breaker", "回撤失控型", "最大回撤突破基金类型允许区间。", "failure"),
    );
  }

  if (contributions.equity >= highestContribution && latestRisk?.largestRiskSource === "equity") {
    tags.push(
      createStrategyTag("equity_heavy_manager", "权益主导型", "组合收益和风险主要由股票驱动。", "allocation"),
    );
  }

  if (contributions.bond > 0 && drawdownWithinLimit) {
    tags.push(
      createStrategyTag(
        "bond_defensive_manager",
        "债券防守型",
        "债券资产在本赛季发挥了较强防守作用。",
        "allocation",
      ),
    );
  }

  if (contributions.commodity >= highestContribution && contributions.commodity > 0) {
    tags.push(
      createStrategyTag(
        "commodity_tactical_manager",
        "商品战术型",
        "商品资产成为本赛季重要收益来源。",
        "allocation",
      ),
    );
  }

  if (contributions.cash > 0 && investorConfidence >= 60 && latestRiskIsLow) {
    tags.push(
      createStrategyTag(
        "cash_buffer_manager",
        "现金缓冲型",
        "现金仓位帮助组合维持稳定和投资人信心。",
        "allocation",
      ),
    );
  }

  if (latestRisk?.concentrationWarning) {
    tags.push(
      createStrategyTag("concentrated_bettor", "集中押注型", "组合风险明显集中在单一资产上。", "risk"),
    );
  }

  if (researchStats.total >= 5 && researchStats.overallAccuracy >= 0.6) {
    tags.push(
      createStrategyTag(
        "research_aligned_manager",
        "研究驱动型",
        "研究员报告整体命中率较高，市场判断参考价值较强。",
        "research",
      ),
    );
  }

  if (researchStats.total >= 5 && researchStats.overallAccuracy < 0.45 && cumulativeReturn > 0) {
    tags.push(
      createStrategyTag(
        "independent_thinker",
        "独立判断型",
        "研究员报告表现较弱，但组合最终仍取得正收益。",
        "research",
      ),
    );
  }

  if (researchStats.total >= 5 && researchStats.overallAccuracy < 0.45 && cumulativeReturn <= 0) {
    tags.push(
      createStrategyTag(
        "noisy_signal_victim",
        "噪音信号受害者",
        "研究员信号表现较弱，组合最终也未能取得正收益。",
        "research",
      ),
    );
  }

  if (investorConfidence >= 80) {
    tags.push(
      createStrategyTag("trust_builder", "信任建设型", "最终投资人信心处于较高水平。", "investor"),
    );
  }

  if (investorConfidence < 40 || fundAum < 900_000) {
    tags.push(
      createStrategyTag(
        "redemption_pressure_manager",
        "赎回压力型",
        "投资人信心不足，基金面临较大赎回压力。",
        "investor",
      ),
    );
  }

  if (fundAum >= 1_100_000) {
    tags.push(
      createStrategyTag("aum_growth_manager", "规模增长型", "基金管理规模较初始规模明显增长。", "investor"),
    );
  }

  if (isLiquidated) {
    tags.push(
      createStrategyTag(
        "liquidated_manager",
        "被迫清盘型",
        "投资人信心跌破最低安全线，基金提前结束运作。",
        "failure",
      ),
    );
  }

  if (isLiquidated && currentDay >= 20) {
    tags.push(
      createStrategyTag(
        "late_stage_failure",
        "后期失守型",
        "接近赛季后段时仍被清盘，说明风险和信心管理在后期恶化。",
        "failure",
      ),
    );
  }

  if (isLiquidated && currentDay < 10) {
    tags.push(
      createStrategyTag(
        "early_failure",
        "早期崩盘型",
        "赛季早期即被清盘，说明初期风险控制严重不足。",
        "failure",
      ),
    );
  }

  return tags;
};

const getConsecutiveLossDays = (history: DayRecord[]) => {
  let lossDays = 0;

  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index].day === 0) {
      break;
    }

    if (history[index].dailyReturn < 0) {
      lossDays += 1;
    } else {
      break;
    }
  }

  return lossDays;
};

export const calculateInvestorConfidence = ({
  currentConfidence,
  dailyReturn,
  history,
  maxDrawdown,
  selectedFundType,
  playerRank,
  fundCount,
}: {
  currentConfidence: number;
  dailyReturn: number;
  history: DayRecord[];
  maxDrawdown: number;
  selectedFundType: FundType;
  playerRank: number;
  fundCount: number;
}) => {
  let confidence = currentConfidence;

  if (dailyReturn > 0) {
    confidence += 1;
  } else if (dailyReturn < 0) {
    confidence -= 1;
  }

  if (getConsecutiveLossDays(history) >= 3) {
    confidence -= 3;
  }

  if (-maxDrawdown < selectedFundType.maxDrawdownLimit) {
    confidence -= 5;
  }

  if (playerRank <= 3) {
    confidence += 1;
  }

  if (playerRank === fundCount) {
    confidence -= 2;
  }

  return clamp(confidence, 0, 100);
};

export const calculateAumFlow = (investorConfidence: number, currentFundAum: number) => {
  let lastAumFlowRate = 0;

  if (investorConfidence >= 80) {
    lastAumFlowRate = 0.008;
  } else if (investorConfidence >= 60) {
    lastAumFlowRate = 0;
  } else if (investorConfidence >= 40) {
    lastAumFlowRate = -0.003;
  } else if (investorConfidence >= 20) {
    lastAumFlowRate = -0.01;
  } else {
    lastAumFlowRate = -0.02;
  }

  const lastAumFlow = currentFundAum * lastAumFlowRate;

  return {
    newFundAum: currentFundAum + lastAumFlow,
    lastAumFlow,
    lastAumFlowRate,
  };
};

export const checkLiquidation = (investorConfidence: number) => investorConfidence < 10;

export const isReturnTargetMet = (state: GameState) =>
  state.portfolioValue / INITIAL_CAPITAL - 1 >= state.selectedFundType.returnTarget;

export const isDrawdownWithinLimit = (state: GameState) =>
  -state.maxDrawdown >= state.selectedFundType.maxDrawdownLimit;

export const getProgressTarget = (selectedFundType: FundType, currentDay: number) =>
  selectedFundType.returnTarget * (currentDay / TOTAL_TRADING_DAYS);

export const shouldGenerateCommitteeReview = (currentDay: number) =>
  currentDay > 0 && currentDay % 5 === 0 && currentDay <= TOTAL_TRADING_DAYS;

export const generateCommitteeReview = ({
  currentDay,
  cumulativeReturn,
  maxDrawdown,
  investorConfidence,
  selectedFundType,
}: {
  currentDay: number;
  cumulativeReturn: number;
  maxDrawdown: number;
  investorConfidence: number;
  selectedFundType: FundType;
}): {
  investmentCommitteeComment: string;
  committeeStatus: Exclude<CommitteeStatus, null>;
  lastCommitteeReviewDay: number;
} => {
  const progressTarget = getProgressTarget(selectedFundType, currentDay);
  const currentDrawdown = -maxDrawdown;

  if (investorConfidence < 40) {
    return {
      committeeStatus: "critical",
      investmentCommitteeComment:
        "投资委员会认为投资人信心已明显不足，基金面临持续赎回压力，需要尽快改善业绩和风险表现。",
      lastCommitteeReviewDay: currentDay,
    };
  }

  if (currentDrawdown < selectedFundType.maxDrawdownLimit) {
    return {
      committeeStatus: "warning",
      investmentCommitteeComment:
        "投资委员会警告最大回撤已超过本基金风格的容忍区间，需要立即降低组合风险。",
      lastCommitteeReviewDay: currentDay,
    };
  }

  if (cumulativeReturn < progressTarget) {
    return {
      committeeStatus: "neutral",
      investmentCommitteeComment:
        "投资委员会认为当前风险控制尚可，但收益进度落后于阶段性目标，需要提高资产配置效率。",
      lastCommitteeReviewDay: currentDay,
    };
  }

  return {
    committeeStatus: "positive",
    investmentCommitteeComment:
      "投资委员会认为当前表现优于阶段性目标，风险控制处于可接受区间，投资人信心保持稳定。",
    lastCommitteeReviewDay: currentDay,
  };
};

const calculateMaxDrawdown = (values: number[]) => {
  let peak = values[0] ?? INITIAL_CAPITAL;
  let maxDrawdown = 0;

  values.forEach((value) => {
    peak = Math.max(peak, value);
    const drawdown = peak > 0 ? (peak - value) / peak : 0;
    maxDrawdown = Math.max(maxDrawdown, drawdown);
  });

  return maxDrawdown;
};

const settleNav = (
  nav: number,
  history: number[],
  allocation: Allocation,
  news: NewsEvent,
  alpha = 0,
) => {
  const dailyReturn =
    calculateDailyReturn(allocation, news.stockReturn, news.bondReturn, news.commodityReturn, CASH_DAILY_RETURN) +
    alpha;
  const nextNav = nav * (1 + dailyReturn);
  const nextHistory = [...history, nextNav];

  return {
    nextNav,
    dailyReturn,
    maxDrawdown: calculateMaxDrawdown(nextHistory),
    nextHistory,
  };
};

const applyAssetPriceMoves = (prices: AssetPrices, news: NewsEvent): AssetPrices => ({
  stock: prices.stock * (1 + news.stockReturn),
  bond: prices.bond * (1 + news.bondReturn),
  commodity: (prices.commodity ?? 100) * (1 + news.commodityReturn),
  cash: prices.cash * (1 + CASH_DAILY_RETURN),
});

const createInitialRecord = (): DayRecord => ({
  day: 0,
  nav: INITIAL_CAPITAL,
  dailyReturn: 0,
  cumulativeReturn: 0,
  maxDrawdown: 0,
  allocation: INITIAL_ALLOCATION,
  assetPrices: INITIAL_ASSET_PRICES,
  newsTitle: "开盘",
  stockReturn: 0,
  bondReturn: 0,
  commodityReturn: 0,
  cashReturn: CASH_DAILY_RETURN,
});

export const createInitialGameState = (selectedFundType: FundType): GameState => {
  const now = new Date().toISOString();
  const currentMarketRegime = STABLE_MARKET_REGIME;
  const pendingNews = generateNewsEventByRegime(currentMarketRegime);
  const analystPerformance = createInitialAnalystPerformance();

  return {
    currentDay: 1,
    isFinished: false,
    isLiquidated: false,
    endReason: null,
    seasonRecordSaved: false,
    selectedFundType,
    investorConfidence: INITIAL_INVESTOR_CONFIDENCE,
    investorConfidenceHistory: [],
    investmentCommitteeComment: "",
    lastCommitteeReviewDay: null,
    committeeStatus: null,
    fundAum: INITIAL_CAPITAL,
    lastAumFlow: 0,
    lastAumFlowRate: 0,
    allocation: INITIAL_ALLOCATION,
    assetPrices: INITIAL_ASSET_PRICES,
    portfolioValue: INITIAL_CAPITAL,
    maxDrawdown: 0,
    history: [createInitialRecord()],
    currentMarketRegime,
    marketRegimeHistory: [createMarketRegimeHistoryRecord(1, currentMarketRegime)],
    pendingNews,
    currentResearchReport: generateResearchReport(pendingNews, analystPerformance),
    researchAccuracyRecords: [],
    analystPerformance,
    assetAttributionRecords: [],
    riskAttributionHistory: [],
    fundManagerScore: null,
    achievements: [],
    strategyTags: [],
    seasonEventLogs: [],
    keyTurningPoints: [],
    aiFunds: AI_FUNDS.map((fund) => ({
      ...fund,
      nav: INITIAL_CAPITAL,
      history: [INITIAL_CAPITAL],
      maxDrawdown: 0,
    })),
    startedAt: now,
    updatedAt: now,
  };
};

const jitterAllocation = (baseAllocation: Allocation, swing: number) =>
  rebalanceToHundred({
    stock: baseAllocation.stock + randomBetween(-swing, swing),
    bond: baseAllocation.bond + randomBetween(-swing, swing),
    commodity: (baseAllocation.commodity ?? 0) + randomBetween(-swing, swing),
    cash: baseAllocation.cash + randomBetween(-swing, swing),
  });

const simulateAiFund = (fund: FundState, news: NewsEvent): FundState => {
  const swing = fund.style === "宏观择时" ? 16 : 8;
  const allocation = jitterAllocation(fund.allocation, swing);
  const alpha = randomBetween(-0.0012, 0.0012);
  const result = settleNav(fund.nav, fund.history, allocation, news, alpha);

  return {
    ...fund,
    allocation,
    nav: result.nextNav,
    history: result.nextHistory,
    maxDrawdown: result.maxDrawdown,
  };
};

export const advanceTradingDay = (state: GameState): GameState => {
  if (state.isFinished || !isAllocationValid(state.allocation)) {
    return state;
  }

  const allocation = rebalanceToHundred(state.allocation);
  const rankingRowsBefore = getRankingRows(state);
  const playerRankBefore = rankingRowsBefore.find((row) => row.isPlayer)?.rank ?? null;
  const actualNews = applyMarketRegimeModifier(state.pendingNews, state.currentMarketRegime);
  const result = settleNav(
    state.portfolioValue,
    state.history.map((record) => record.nav),
    allocation,
    actualNews,
  );
  const assetPrices = applyAssetPriceMoves(state.assetPrices, actualNews);
  const cumulativeReturn = result.nextNav / INITIAL_CAPITAL - 1;
  const aiFunds = state.aiFunds.map((fund) => simulateAiFund(fund, actualNews));
  const dayRecord: DayRecord = {
    day: state.currentDay,
    nav: result.nextNav,
    dailyReturn: result.dailyReturn,
    cumulativeReturn,
    maxDrawdown: result.maxDrawdown,
    allocation,
    assetPrices,
    newsTitle: state.pendingNews.title,
    stockReturn: actualNews.stockReturn,
    bondReturn: actualNews.bondReturn,
    commodityReturn: actualNews.commodityReturn,
    cashReturn: CASH_DAILY_RETURN,
  };
  const researchAccuracyRecord = evaluateResearchAccuracy({
    currentDay: state.currentDay,
    currentResearchReport: state.currentResearchReport,
    actualEquityReturn: actualNews.stockReturn,
    actualBondReturn: actualNews.bondReturn,
  });
  const researchAccuracyRecords = [
    ...(state.researchAccuracyRecords ?? []).filter((record) => record.day !== state.currentDay),
    researchAccuracyRecord,
  ].sort((a, b) => a.day - b.day);
  const assetAttributionRecord = calculateAssetAttribution({
    currentDay: state.currentDay,
    allocation,
    equityReturn: actualNews.stockReturn,
    bondReturn: actualNews.bondReturn,
    commodityReturn: actualNews.commodityReturn,
    cashReturn: CASH_DAILY_RETURN,
  });
  const assetAttributionRecords = [
    ...(state.assetAttributionRecords ?? []).filter((record) => record.day !== state.currentDay),
    assetAttributionRecord,
  ].sort((a, b) => a.day - b.day);
  const riskAttributionSnapshot = calculateRiskAttribution({
    currentDay: state.currentDay,
    allocation,
  });
  const riskAttributionHistory = [
    ...(state.riskAttributionHistory ?? []).filter((snapshot) => snapshot.day !== state.currentDay),
    riskAttributionSnapshot,
  ].sort((a, b) => a.day - b.day);
  const analystPerformance = calculateAnalystPerformance(researchAccuracyRecords);
  const rankingRows = getRankingRows({
    ...state,
    allocation,
    assetPrices,
    portfolioValue: result.nextNav,
    maxDrawdown: result.maxDrawdown,
    history: [...state.history, dayRecord],
    aiFunds,
    lastCompleted: dayRecord,
  });
  const playerRank = rankingRows.find((row) => row.isPlayer)?.rank ?? rankingRows.length;
  const investorConfidence = calculateInvestorConfidence({
    currentConfidence: state.investorConfidence,
    dailyReturn: result.dailyReturn,
    history: [...state.history, dayRecord],
    maxDrawdown: result.maxDrawdown,
    selectedFundType: state.selectedFundType,
    playerRank,
    fundCount: rankingRows.length,
  });
  const investorConfidenceHistory = [
    ...(state.investorConfidenceHistory ?? []).filter((record) => record.day !== state.currentDay),
    { day: state.currentDay, value: investorConfidence },
  ];
  const aumFlow = calculateAumFlow(investorConfidence, state.fundAum);
  const isLiquidated = checkLiquidation(investorConfidence);
  const completed = state.currentDay >= TOTAL_TRADING_DAYS;
  const isFinished = isLiquidated || completed;
  const isCommitteeReviewDay = shouldGenerateCommitteeReview(state.currentDay);
  const committeeReview = isCommitteeReviewDay
    ? generateCommitteeReview({
        currentDay: state.currentDay,
        cumulativeReturn,
        maxDrawdown: result.maxDrawdown,
        investorConfidence,
        selectedFundType: state.selectedFundType,
      })
    : {
        investmentCommitteeComment: state.investmentCommitteeComment,
        committeeStatus: state.committeeStatus,
        lastCommitteeReviewDay: state.lastCommitteeReviewDay,
      };
  const fundManagerScore = isFinished
    ? calculateFundManagerScore({
        cumulativeReturn,
        maxDrawdown: result.maxDrawdown,
        investorConfidence,
        fundAum: aumFlow.newFundAum,
        selectedFundType: state.selectedFundType,
        finalRanking: playerRank,
        isLiquidated,
      })
    : (state.fundManagerScore ?? null);
  const achievements = isFinished
    ? calculateAchievements({
        cumulativeReturn,
        maxDrawdown: result.maxDrawdown,
        investorConfidence,
        investorConfidenceHistory,
        fundAum: aumFlow.newFundAum,
        selectedFundType: state.selectedFundType,
        finalRanking: playerRank,
        isLiquidated,
        assetAttributionRecords,
        researchAccuracyRecords,
      })
    : (state.achievements ?? []);
  const strategyTags = isFinished
    ? calculateStrategyTags({
        cumulativeReturn,
        maxDrawdown: result.maxDrawdown,
        selectedFundType: state.selectedFundType,
        investorConfidence,
        fundAum: aumFlow.newFundAum,
        isLiquidated,
        currentDay: state.currentDay,
        assetAttributionRecords,
        riskAttributionHistory,
        researchAccuracyRecords,
      })
    : (state.strategyTags ?? []);
  const seasonEventLog = createSeasonEventLog({
    currentDay: state.currentDay,
    currentMarketRegime: state.currentMarketRegime,
    currentNewsEvent: state.pendingNews,
    currentResearchReport: state.currentResearchReport,
    allocation,
    assetReturns: {
      equityReturn: actualNews.stockReturn,
      bondReturn: actualNews.bondReturn,
      commodityReturn: actualNews.commodityReturn,
      cashReturn: CASH_DAILY_RETURN,
    },
    portfolioReturn: result.dailyReturn,
    updatedPortfolioValue: result.nextNav,
    updatedCumulativeReturn: cumulativeReturn,
    updatedMaxDrawdown: result.maxDrawdown,
    investorConfidenceBefore: state.investorConfidence,
    investorConfidenceAfter: investorConfidence,
    fundAumBefore: state.fundAum,
    fundAumAfter: aumFlow.newFundAum,
    lastAumFlow: aumFlow.lastAumFlow,
    lastAumFlowRate: aumFlow.lastAumFlowRate,
    rankingBefore: playerRankBefore,
    rankingAfter: playerRank,
    committeeComment: isCommitteeReviewDay ? committeeReview.investmentCommitteeComment : undefined,
    committeeStatus: isCommitteeReviewDay ? committeeReview.committeeStatus : null,
    latestRiskAttributionSnapshot: riskAttributionSnapshot,
    isLiquidationEvent: isLiquidated,
  });
  const seasonEventLogs = [
    ...(state.seasonEventLogs ?? []).filter((log) => log.day !== state.currentDay),
    seasonEventLog,
  ].sort((a, b) => a.day - b.day);
  const keyTurningPoints = isFinished
    ? calculateKeyTurningPoints(seasonEventLogs)
    : (state.keyTurningPoints ?? []);
  const nextMarketRegime = isFinished
    ? state.currentMarketRegime
    : generateNextMarketRegime(state.currentMarketRegime, state.marketRegimeHistory);
  const nextMarketRegimeHistory = isFinished
    ? state.marketRegimeHistory
    : [...state.marketRegimeHistory, createMarketRegimeHistoryRecord(state.currentDay + 1, nextMarketRegime)];
  const nextPendingNews = isFinished ? state.pendingNews : generateNewsEventByRegime(nextMarketRegime);

  return {
    ...state,
    currentDay: isFinished ? state.currentDay : state.currentDay + 1,
    isFinished,
    isLiquidated,
    endReason: isLiquidated ? "liquidated" : completed ? "completed" : null,
    allocation,
    assetPrices,
    investorConfidence,
    investorConfidenceHistory,
    investmentCommitteeComment: committeeReview.investmentCommitteeComment,
    committeeStatus: committeeReview.committeeStatus,
    lastCommitteeReviewDay: committeeReview.lastCommitteeReviewDay,
    fundAum: aumFlow.newFundAum,
    lastAumFlow: aumFlow.lastAumFlow,
    lastAumFlowRate: aumFlow.lastAumFlowRate,
    portfolioValue: result.nextNav,
    maxDrawdown: result.maxDrawdown,
    history: [...state.history, dayRecord],
    currentMarketRegime: nextMarketRegime,
    marketRegimeHistory: nextMarketRegimeHistory,
    pendingNews: nextPendingNews,
    currentResearchReport: isFinished ? state.currentResearchReport : generateResearchReport(nextPendingNews, analystPerformance),
    researchAccuracyRecords,
    analystPerformance,
    assetAttributionRecords,
    riskAttributionHistory,
    fundManagerScore,
    achievements,
    strategyTags,
    seasonEventLogs,
    keyTurningPoints,
    aiFunds,
    lastCompleted: dayRecord,
    updatedAt: new Date().toISOString(),
  };
};

const demoAllocations = {
  balanced: { stock: 42, bond: 32, commodity: 12, cash: 14 },
  riskOn: { stock: 52, bond: 24, commodity: 12, cash: 12 },
  riskOff: { stock: 26, bond: 44, commodity: 14, cash: 16 },
  defensive: { stock: 18, bond: 48, commodity: 10, cash: 24 },
} satisfies Record<string, Allocation>;

const getDemoAllocation = (state: GameState): Allocation => {
  if (state.investorConfidence < 45 || state.maxDrawdown > 0.055) {
    return demoAllocations.defensive;
  }

  if (state.currentMarketRegime.equityBias === "positive") {
    return demoAllocations.riskOn;
  }

  if (state.currentMarketRegime.volatilityLevel === "high") {
    return demoAllocations.riskOff;
  }

  return demoAllocations.balanced;
};

export const createDemoSeasonState = (): GameState => {
  const demoFundType = getFundTypeById("multi-asset") ?? FUND_TYPES[0];
  let bestSeason = createInitialGameState(demoFundType);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    let season = createInitialGameState(demoFundType);

    while (!season.isFinished) {
      season = advanceTradingDay({
        ...season,
        allocation: getDemoAllocation(season),
      });
    }

    if (!season.isLiquidated) {
      return {
        ...season,
        seasonRecordSaved: false,
        updatedAt: new Date().toISOString(),
      };
    }

    if (season.history.length > bestSeason.history.length) {
      bestSeason = season;
    }
  }

  return {
    ...bestSeason,
    seasonRecordSaved: false,
    updatedAt: new Date().toISOString(),
  };
};

export const getRiskRating = (allocation: Allocation) => {
  if (allocation.stock > 70) {
    return "激进型";
  }

  if (allocation.bond > 60) {
    return "稳健型";
  }

  if (allocation.cash > 50) {
    return "保守型";
  }

  return "平衡型";
};

export const getRankingRows = (state: GameState): RankingRow[] => {
  const rows: Omit<RankingRow, "rank">[] = [
    {
      id: "player",
      name: "你的基金",
      style: state.selectedFundType.style,
      nav: state.portfolioValue,
      cumulativeReturn: state.portfolioValue / INITIAL_CAPITAL - 1,
      maxDrawdown: state.maxDrawdown,
      isPlayer: true,
    },
    ...state.aiFunds.map((fund) => ({
      id: fund.id,
      name: fund.name,
      style: fund.style,
      nav: fund.nav,
      cumulativeReturn: fund.nav / INITIAL_CAPITAL - 1,
      maxDrawdown: fund.maxDrawdown,
      isPlayer: false,
    })),
  ];

  return rows
    .sort((a, b) => b.nav - a.nav)
    .map((row, index) => ({
      ...row,
      rank: index + 1,
    }));
};

export const getManagerRating = (state: GameState, rank: number) => {
  const finalReturn = state.portfolioValue / INITIAL_CAPITAL - 1;

  if (rank === 1 && finalReturn >= 0.12) {
    return "传奇级资本舵手";
  }

  if (rank <= 2 && finalReturn >= 0.08) {
    return "明星基金经理";
  }

  if (finalReturn > 0 && state.maxDrawdown <= 0.06) {
    return "稳健复利派";
  }

  if (finalReturn < 0) {
    return "逆风学习期";
  }

  return "合格管理者";
};

const isRecordCompatible = (record: Partial<DayRecord>) =>
  typeof record.day === "number" &&
  typeof record.nav === "number" &&
  typeof record.dailyReturn === "number" &&
  typeof record.cumulativeReturn === "number" &&
  typeof record.maxDrawdown === "number" &&
  Boolean(record.allocation) &&
  Boolean(record.assetPrices);

const withCommodityAllocation = (allocation: Partial<Allocation> | undefined): Allocation => ({
  stock: typeof allocation?.stock === "number" ? allocation.stock : INITIAL_ALLOCATION.stock,
  bond: typeof allocation?.bond === "number" ? allocation.bond : INITIAL_ALLOCATION.bond,
  commodity: typeof allocation?.commodity === "number" ? allocation.commodity : 0,
  cash: typeof allocation?.cash === "number" ? allocation.cash : INITIAL_ALLOCATION.cash,
});

const withCommodityAssetPrices = (assetPrices: Partial<AssetPrices> | undefined): AssetPrices => ({
  stock: typeof assetPrices?.stock === "number" ? assetPrices.stock : INITIAL_ASSET_PRICES.stock,
  bond: typeof assetPrices?.bond === "number" ? assetPrices.bond : INITIAL_ASSET_PRICES.bond,
  commodity: typeof assetPrices?.commodity === "number" ? assetPrices.commodity : INITIAL_ASSET_PRICES.commodity,
  cash: typeof assetPrices?.cash === "number" ? assetPrices.cash : INITIAL_ASSET_PRICES.cash,
});

const withCommodityNewsEvent = (newsEvent: NewsEvent): NewsEvent => {
  const template = NEWS_TEMPLATES.find((template) => template.id === newsEvent.id);
  const commodityRange = newsEvent.commodityRange ?? template?.commodityRange ?? [-0.005, 0.005];

  return {
    ...newsEvent,
    commodityRange,
    commodityReturn:
      typeof newsEvent.commodityReturn === "number"
        ? newsEvent.commodityReturn
        : randomBetween(commodityRange[0], commodityRange[1]),
  };
};

const withCommodityDayRecord = (record: DayRecord): DayRecord => ({
  ...record,
  allocation: withCommodityAllocation(record.allocation),
  assetPrices: withCommodityAssetPrices(record.assetPrices),
  commodityReturn: typeof record.commodityReturn === "number" ? record.commodityReturn : 0,
});

const withCommodityFundState = (fund: FundState): FundState => ({
  ...fund,
  allocation: withCommodityAllocation(fund.allocation),
});

const isCompatibleGameState = (value: unknown): value is GameState => {
  const state = value as Partial<GameState>;
  const selectedFundType = state.selectedFundType?.id
    ? getFundTypeById(state.selectedFundType.id)
    : undefined;

  return Boolean(
    state &&
      selectedFundType &&
      typeof state.currentDay === "number" &&
      typeof state.isFinished === "boolean" &&
      (typeof state.isLiquidated === "boolean" || state.isLiquidated === undefined) &&
      (state.endReason === "completed" ||
        state.endReason === "liquidated" ||
        state.endReason === null ||
        state.endReason === undefined) &&
      (typeof state.seasonRecordSaved === "boolean" || state.seasonRecordSaved === undefined) &&
      typeof state.portfolioValue === "number" &&
      typeof state.maxDrawdown === "number" &&
      (typeof state.investorConfidence === "number" || state.investorConfidence === undefined) &&
      (state.investorConfidenceHistory === undefined || Array.isArray(state.investorConfidenceHistory)) &&
      (typeof state.investmentCommitteeComment === "string" ||
        state.investmentCommitteeComment === undefined) &&
      (typeof state.lastCommitteeReviewDay === "number" ||
        state.lastCommitteeReviewDay === null ||
        state.lastCommitteeReviewDay === undefined) &&
      (state.committeeStatus === "positive" ||
        state.committeeStatus === "neutral" ||
        state.committeeStatus === "warning" ||
        state.committeeStatus === "critical" ||
        state.committeeStatus === null ||
        state.committeeStatus === undefined) &&
      (typeof state.fundAum === "number" || state.fundAum === undefined) &&
      (typeof state.lastAumFlow === "number" || state.lastAumFlow === undefined) &&
      (typeof state.lastAumFlowRate === "number" || state.lastAumFlowRate === undefined) &&
      state.allocation &&
      state.assetPrices &&
      state.pendingNews &&
      (state.currentMarketRegime === undefined || Boolean(state.currentMarketRegime)) &&
      (state.marketRegimeHistory === undefined || Array.isArray(state.marketRegimeHistory)) &&
      (state.currentResearchReport === undefined || Boolean(state.currentResearchReport)) &&
      (state.researchAccuracyRecords === undefined || Array.isArray(state.researchAccuracyRecords)) &&
      (state.analystPerformance === undefined || Array.isArray(state.analystPerformance)) &&
      (state.assetAttributionRecords === undefined || Array.isArray(state.assetAttributionRecords)) &&
      (state.riskAttributionHistory === undefined || Array.isArray(state.riskAttributionHistory)) &&
      (state.fundManagerScore === undefined ||
        state.fundManagerScore === null ||
        typeof state.fundManagerScore === "object") &&
      (state.achievements === undefined || Array.isArray(state.achievements)) &&
      (state.strategyTags === undefined || Array.isArray(state.strategyTags)) &&
      (state.seasonEventLogs === undefined || Array.isArray(state.seasonEventLogs)) &&
      (state.keyTurningPoints === undefined || Array.isArray(state.keyTurningPoints)) &&
      Array.isArray(state.history) &&
      state.history.every(isRecordCompatible) &&
      Array.isArray(state.aiFunds),
  );
};

export const loadGameState = (): GameState | null => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as unknown;

    if (!isCompatibleGameState(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const selectedFundType = getFundTypeById(parsed.selectedFundType.id as FundTypeId);

    if (!selectedFundType) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const researchAccuracyRecords = Array.isArray(parsed.researchAccuracyRecords)
      ? parsed.researchAccuracyRecords
      : [];
    const analystPerformance = calculateAnalystPerformance(researchAccuracyRecords);
    const pendingNews = withCommodityNewsEvent(parsed.pendingNews);
    const history = parsed.history.map(withCommodityDayRecord);
    const currentMarketRegime = parsed.currentMarketRegime?.id
      ? getMarketRegimeById(parsed.currentMarketRegime.id) ?? STABLE_MARKET_REGIME
      : STABLE_MARKET_REGIME;
    const marketRegimeHistory =
      Array.isArray(parsed.marketRegimeHistory) && parsed.marketRegimeHistory.length > 0
        ? parsed.marketRegimeHistory.map((record) => {
            const regime = getMarketRegimeById(record.regimeId);

            return {
              day: record.day,
              regimeId: regime?.id ?? record.regimeId,
              regimeName: regime?.name ?? record.regimeName,
            };
          })
        : createFallbackMarketRegimeHistory(parsed.currentDay, currentMarketRegime);

    return {
      ...parsed,
      selectedFundType,
      allocation: withCommodityAllocation(parsed.allocation),
      assetPrices: withCommodityAssetPrices(parsed.assetPrices),
      history,
      pendingNews,
      currentMarketRegime,
      marketRegimeHistory,
      investorConfidence:
        typeof parsed.investorConfidence === "number"
          ? clamp(parsed.investorConfidence, 0, 100)
          : INITIAL_INVESTOR_CONFIDENCE,
      investorConfidenceHistory: Array.isArray(parsed.investorConfidenceHistory)
        ? parsed.investorConfidenceHistory
        : [],
      fundAum: typeof parsed.fundAum === "number" ? parsed.fundAum : INITIAL_CAPITAL,
      lastAumFlow: typeof parsed.lastAumFlow === "number" ? parsed.lastAumFlow : 0,
      lastAumFlowRate: typeof parsed.lastAumFlowRate === "number" ? parsed.lastAumFlowRate : 0,
      isLiquidated: parsed.isLiquidated ?? false,
      endReason: parsed.endReason ?? null,
      investmentCommitteeComment:
        typeof parsed.investmentCommitteeComment === "string" ? parsed.investmentCommitteeComment : "",
      lastCommitteeReviewDay:
        typeof parsed.lastCommitteeReviewDay === "number" ? parsed.lastCommitteeReviewDay : null,
      committeeStatus: parsed.committeeStatus ?? null,
      currentResearchReport: parsed.currentResearchReport ?? generateResearchReport(pendingNews, analystPerformance),
      researchAccuracyRecords,
      analystPerformance,
      assetAttributionRecords: Array.isArray(parsed.assetAttributionRecords)
        ? parsed.assetAttributionRecords
        : [],
      riskAttributionHistory: Array.isArray(parsed.riskAttributionHistory)
        ? parsed.riskAttributionHistory
        : [],
      fundManagerScore: parsed.fundManagerScore ?? null,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      strategyTags: Array.isArray(parsed.strategyTags) ? parsed.strategyTags : [],
      seasonEventLogs: Array.isArray(parsed.seasonEventLogs) ? parsed.seasonEventLogs : [],
      keyTurningPoints: Array.isArray(parsed.keyTurningPoints) ? parsed.keyTurningPoints : [],
      seasonRecordSaved: parsed.seasonRecordSaved ?? false,
      aiFunds: parsed.aiFunds.map(withCommodityFundState),
      lastCompleted: parsed.lastCompleted ? withCommodityDayRecord(parsed.lastCompleted) : undefined,
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const saveGameState = (state: GameState) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const clearGameState = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
};
