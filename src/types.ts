export type AssetKey = "stock" | "bond" | "commodity" | "cash";

export interface Allocation {
  stock: number;
  bond: number;
  commodity: number;
  cash: number;
}

export interface AssetPrices {
  stock: number;
  bond: number;
  commodity: number;
  cash: number;
}

export type FundTypeId = "equity-growth" | "bond-stable" | "multi-asset" | "absolute-return";

export interface FundType {
  id: FundTypeId;
  name: string;
  returnTarget: number;
  maxDrawdownLimit: number;
  style: string;
  description: string;
}

export interface NewsTemplate {
  id: string;
  title: string;
  summary: string;
  signal: string;
  stockRange: [number, number];
  bondRange: [number, number];
  commodityRange: [number, number];
  tone: "positive" | "negative" | "mixed" | "neutral";
}

export interface NewsEvent extends NewsTemplate {
  stockReturn: number;
  bondReturn: number;
  commodityReturn: number;
}

export type MarketRegimeBias = "positive" | "neutral" | "negative";
export type VolatilityLevel = "low" | "medium" | "high";

export interface MarketRegime {
  id: string;
  name: string;
  description: string;
  equityBias: MarketRegimeBias;
  bondBias: MarketRegimeBias;
  commodityBias: MarketRegimeBias;
  volatilityLevel: VolatilityLevel;
  equityReturnModifier: number;
  bondReturnModifier: number;
  commodityReturnModifier: number;
}

export interface MarketRegimeHistoryRecord {
  day: number;
  regimeId: string;
  regimeName: string;
}

export type AnalystType = "macro" | "equity" | "fixedIncome" | "risk";
export type MarketView = "bullish" | "neutral" | "bearish";
export type AccuracyTag = "high" | "medium" | "low";
export type AnalystRating = "elite" | "reliable" | "average" | "unreliable" | "unknown";

export interface ResearchReport {
  id: string;
  analystType: AnalystType;
  title: string;
  summary: string;
  equityView: MarketView;
  bondView: MarketView;
  confidence: number;
  accuracyTag: AccuracyTag;
}

export interface ResearchAccuracyRecord {
  day: number;
  reportId: string;
  analystType: AnalystType;
  equityView: MarketView;
  bondView: MarketView;
  actualEquityReturn: number;
  actualBondReturn: number;
  equityCorrect: boolean;
  bondCorrect: boolean;
  overallCorrect: boolean;
}

export interface AnalystPerformance {
  analystType: AnalystType;
  totalReports: number;
  overallAccuracy: number;
  equityAccuracy: number;
  bondAccuracy: number;
  rating: AnalystRating;
  summary: string;
}

export interface AssetAttributionRecord {
  day: number;
  equityAllocation: number;
  bondAllocation: number;
  commodityAllocation: number;
  cashAllocation: number;
  equityReturn: number;
  bondReturn: number;
  commodityReturn: number;
  cashReturn: number;
  equityContribution: number;
  bondContribution: number;
  commodityContribution: number;
  cashContribution: number;
  totalPortfolioReturn: number;
}

export type RiskSource = "equity" | "bond" | "commodity" | "cash";
export type RiskLevel = "low" | "medium" | "high" | "extreme";

export interface RiskAttributionSnapshot {
  day: number;
  equityRiskContribution: number;
  bondRiskContribution: number;
  commodityRiskContribution: number;
  cashRiskContribution: number;
  equityRiskShare: number;
  bondRiskShare: number;
  commodityRiskShare: number;
  cashRiskShare: number;
  totalRiskScore: number;
  largestRiskSource: RiskSource | null;
  concentrationWarning: boolean;
  riskLevel: RiskLevel;
}

export type FundManagerGrade = "S" | "A" | "B" | "C" | "D" | "F";

export interface FundManagerScore {
  totalScore: number;
  returnScore: number;
  riskScore: number;
  confidenceScore: number;
  aumScore: number;
  rankingScore: number;
  grade: FundManagerGrade;
  title: string;
  summary: string;
}

export type AchievementCategory =
  | "return"
  | "risk"
  | "investor"
  | "aum"
  | "ranking"
  | "asset"
  | "research"
  | "failure";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  unlocked: boolean;
}

export interface InvestorConfidenceHistoryRecord {
  day: number;
  value: number;
}

export type StrategyTagCategory =
  | "return"
  | "risk"
  | "allocation"
  | "research"
  | "investor"
  | "style"
  | "failure";

export interface StrategyTag {
  id: string;
  title: string;
  description: string;
  category: StrategyTagCategory;
}

export interface SeasonEventLog {
  day: number;
  marketRegimeName: string;
  newsTitle: string;
  researchReportTitle: string;
  equityAllocation: number;
  bondAllocation: number;
  commodityAllocation: number;
  cashAllocation: number;
  equityReturn: number;
  bondReturn: number;
  commodityReturn: number;
  cashReturn: number;
  portfolioReturn: number;
  portfolioValue: number;
  cumulativeReturn: number;
  maxDrawdown: number;
  investorConfidenceBefore: number;
  investorConfidenceAfter: number;
  confidenceChange: number;
  fundAumBefore: number;
  fundAumAfter: number;
  aumFlow: number;
  aumFlowRate: number;
  rankingBefore: number | null;
  rankingAfter: number | null;
  committeeComment?: string;
  committeeStatus?: CommitteeStatus;
  riskLevel?: RiskLevel | null;
  largestRiskSource?: RiskSource | null;
  isLiquidationEvent: boolean;
}

export type KeyTurningPointType =
  | "best_return_day"
  | "worst_return_day"
  | "confidence_drop"
  | "aum_outflow"
  | "committee_warning"
  | "liquidation"
  | "risk_spike"
  | "ranking_drop"
  | "ranking_improvement";

export type KeyTurningPointSeverity = "positive" | "neutral" | "warning" | "critical";

export interface KeyTurningPoint {
  id: string;
  day: number;
  type: KeyTurningPointType;
  title: string;
  description: string;
  severity: KeyTurningPointSeverity;
}

export interface SeasonRecord {
  id: string;
  createdAt: string;
  fundTypeName: string;
  fundStyle: string;
  endReason: "completed" | "liquidated";
  finalDay: number;
  finalPortfolioValue: number;
  cumulativeReturn: number;
  maxDrawdown: number;
  finalInvestorConfidence: number;
  finalFundAum: number;
  finalRanking: number;
  managerScore: number;
  managerGrade: FundManagerGrade;
  managerTitle: string;
  unlockedAchievementCount: number;
  topAchievementTitles: string[];
  strategyTagTitles: string[];
  keyTurningPointTitles: string[];
}

export interface CareerAnalytics {
  totalSeasons: number;
  completedSeasons: number;
  liquidatedSeasons: number;
  liquidationRate: number;
  averageManagerScore: number;
  bestManagerScore: number;
  worstManagerScore: number;
  averageReturn: number;
  bestReturn: number;
  worstReturn: number;
  averageMaxDrawdown: number;
  averageFinalInvestorConfidence: number;
  averageFinalFundAum: number;
  bestSeason: SeasonRecord | null;
  worstSeason: SeasonRecord | null;
  bestReturnSeason: SeasonRecord | null;
  worstReturnSeason: SeasonRecord | null;
  mostPlayedFundType: string | null;
  bestFundTypeByAverageScore: string | null;
  bestFundTypeByAverageReturn: string | null;
  gradeDistribution: Record<FundManagerGrade, number>;
  mostCommonStrategyTag: string | null;
  topStrategyTags: Array<{
    title: string;
    count: number;
  }>;
  failureTagCount: number;
}

export interface FundTypeAnalytics {
  fundTypeName: string;
  seasons: number;
  completedSeasons: number;
  liquidatedSeasons: number;
  averageScore: number;
  averageReturn: number;
  averageMaxDrawdown: number;
  averageRanking: number;
  bestScore: number;
  bestReturn: number;
}

export interface DayRecord {
  day: number;
  nav: number;
  dailyReturn: number;
  cumulativeReturn: number;
  maxDrawdown: number;
  allocation: Allocation;
  assetPrices: AssetPrices;
  newsTitle: string;
  stockReturn: number;
  bondReturn: number;
  commodityReturn: number;
  cashReturn: number;
}

export interface FundState {
  id: string;
  name: string;
  style: string;
  nav: number;
  history: number[];
  maxDrawdown: number;
  allocation: Allocation;
}

export interface RankingRow {
  id: string;
  rank: number;
  name: string;
  style: string;
  nav: number;
  cumulativeReturn: number;
  maxDrawdown: number;
  isPlayer: boolean;
}

export type EndReason = "completed" | "liquidated" | null;

export type CommitteeStatus = "positive" | "neutral" | "warning" | "critical" | null;

export interface GameState {
  currentDay: number;
  isFinished: boolean;
  isLiquidated: boolean;
  endReason: EndReason;
  seasonRecordSaved: boolean;
  selectedFundType: FundType;
  investorConfidence: number;
  investorConfidenceHistory: InvestorConfidenceHistoryRecord[];
  investmentCommitteeComment: string;
  lastCommitteeReviewDay: number | null;
  committeeStatus: CommitteeStatus;
  fundAum: number;
  lastAumFlow: number;
  lastAumFlowRate: number;
  allocation: Allocation;
  assetPrices: AssetPrices;
  portfolioValue: number;
  maxDrawdown: number;
  history: DayRecord[];
  currentMarketRegime: MarketRegime;
  marketRegimeHistory: MarketRegimeHistoryRecord[];
  pendingNews: NewsEvent;
  currentResearchReport: ResearchReport;
  researchAccuracyRecords: ResearchAccuracyRecord[];
  analystPerformance: AnalystPerformance[];
  assetAttributionRecords: AssetAttributionRecord[];
  riskAttributionHistory: RiskAttributionSnapshot[];
  fundManagerScore: FundManagerScore | null;
  achievements: Achievement[];
  strategyTags: StrategyTag[];
  seasonEventLogs: SeasonEventLog[];
  keyTurningPoints: KeyTurningPoint[];
  aiFunds: FundState[];
  lastCompleted?: DayRecord;
  startedAt: string;
  updatedAt: string;
}
