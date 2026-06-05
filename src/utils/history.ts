import type { CareerAnalytics, FundManagerGrade, FundTypeAnalytics, GameState, SeasonRecord } from "../types";
import { getRankingRows, INITIAL_CAPITAL } from "./game";

export const SEASON_RECORDS_KEY = "marketManagerSeasonRecords";

const isSeasonRecord = (value: unknown): value is SeasonRecord => {
  const record = value as Partial<SeasonRecord>;

  return Boolean(
    record &&
      typeof record.id === "string" &&
      typeof record.createdAt === "string" &&
      typeof record.fundTypeName === "string" &&
      typeof record.fundStyle === "string" &&
      (record.endReason === "completed" || record.endReason === "liquidated") &&
      typeof record.finalDay === "number" &&
      typeof record.finalPortfolioValue === "number" &&
      typeof record.cumulativeReturn === "number" &&
      typeof record.maxDrawdown === "number" &&
      typeof record.finalInvestorConfidence === "number" &&
      typeof record.finalFundAum === "number" &&
      typeof record.finalRanking === "number" &&
      typeof record.managerScore === "number" &&
      typeof record.managerGrade === "string" &&
      typeof record.managerTitle === "string" &&
      typeof record.unlockedAchievementCount === "number" &&
      Array.isArray(record.topAchievementTitles) &&
      (record.strategyTagTitles === undefined || Array.isArray(record.strategyTagTitles)) &&
      (record.keyTurningPointTitles === undefined || Array.isArray(record.keyTurningPointTitles)),
  );
};

export const getSeasonRecords = (): SeasonRecord[] => {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SEASON_RECORDS_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isSeasonRecord)
      .map((record) => ({
        ...record,
        strategyTagTitles: Array.isArray(record.strategyTagTitles) ? record.strategyTagTitles : [],
        keyTurningPointTitles: Array.isArray(record.keyTurningPointTitles) ? record.keyTurningPointTitles : [],
      }))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
};

export const saveSeasonRecord = (record: SeasonRecord): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const records = getSeasonRecords();

    if (records.some((existing) => existing.id === record.id)) {
      return;
    }

    window.localStorage.setItem(SEASON_RECORDS_KEY, JSON.stringify([record, ...records]));
  } catch {
    // History should never block the current game result page.
  }
};

export const clearSeasonRecords = (): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(SEASON_RECORDS_KEY);
  } catch {
    // Ignore storage failures so the UI remains usable.
  }
};

export const createSeasonRecord = (gameState: GameState): SeasonRecord => {
  const playerRank = getRankingRows(gameState).find((row) => row.isPlayer)?.rank ?? 0;
  const fundManagerScore = gameState.fundManagerScore;
  const unlockedAchievements = gameState.achievements.filter((achievement) => achievement.unlocked);
  const endReason = gameState.endReason === "liquidated" ? "liquidated" : "completed";

  return {
    id: `season-${gameState.startedAt}`,
    createdAt: new Date().toISOString(),
    fundTypeName: gameState.selectedFundType.name,
    fundStyle: gameState.selectedFundType.style,
    endReason,
    finalDay: gameState.currentDay,
    finalPortfolioValue: gameState.portfolioValue,
    cumulativeReturn: gameState.portfolioValue / INITIAL_CAPITAL - 1,
    maxDrawdown: gameState.maxDrawdown,
    finalInvestorConfidence: gameState.investorConfidence,
    finalFundAum: gameState.fundAum,
    finalRanking: playerRank,
    managerScore: fundManagerScore?.totalScore ?? 0,
    managerGrade: fundManagerScore?.grade ?? "F",
    managerTitle: fundManagerScore?.title ?? "未评级经理",
    unlockedAchievementCount: unlockedAchievements.length,
    topAchievementTitles: unlockedAchievements.slice(0, 3).map((achievement) => achievement.title),
    strategyTagTitles: gameState.strategyTags.slice(0, 5).map((tag) => tag.title),
    keyTurningPointTitles: gameState.keyTurningPoints.slice(0, 3).map((point) => point.title),
  };
};

const emptyGradeDistribution = (): Record<FundManagerGrade, number> => ({
  S: 0,
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  F: 0,
});

const average = (values: number[]) =>
  values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

const getBestBy = (records: SeasonRecord[], selector: (record: SeasonRecord) => number) =>
  records.reduce<SeasonRecord | null>(
    (best, record) => (!best || selector(record) > selector(best) ? record : best),
    null,
  );

const getWorstBy = (records: SeasonRecord[], selector: (record: SeasonRecord) => number) =>
  records.reduce<SeasonRecord | null>(
    (worst, record) => (!worst || selector(record) < selector(worst) ? record : worst),
    null,
  );

const FAILURE_STRATEGY_TAG_TITLES = new Set(["回撤失控型", "被迫清盘型", "后期失守型", "早期崩盘型"]);

const getStrategyTagStats = (records: SeasonRecord[]) => {
  const tagCounts = records
    .flatMap((record) => record.strategyTagTitles ?? [])
    .reduce<Record<string, number>>((counts, title) => {
      counts[title] = (counts[title] ?? 0) + 1;
      return counts;
    }, {});
  const rankedTags = Object.entries(tagCounts)
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, "zh-CN"));

  return {
    mostCommonStrategyTag: rankedTags[0]?.title ?? null,
    topStrategyTags: rankedTags.slice(0, 3),
    failureTagCount: records.reduce(
      (count, record) =>
        count + (record.strategyTagTitles ?? []).filter((title) => FAILURE_STRATEGY_TAG_TITLES.has(title)).length,
      0,
    ),
  };
};

export const calculateFundTypeAnalytics = (records: SeasonRecord[]): FundTypeAnalytics[] => {
  const groups = records.reduce<Record<string, SeasonRecord[]>>((accumulator, record) => {
    accumulator[record.fundTypeName] = [...(accumulator[record.fundTypeName] ?? []), record];
    return accumulator;
  }, {});

  return Object.entries(groups)
    .map(([fundTypeName, groupRecords]) => ({
      fundTypeName,
      seasons: groupRecords.length,
      completedSeasons: groupRecords.filter((record) => record.endReason === "completed").length,
      liquidatedSeasons: groupRecords.filter((record) => record.endReason === "liquidated").length,
      averageScore: average(groupRecords.map((record) => record.managerScore)),
      averageReturn: average(groupRecords.map((record) => record.cumulativeReturn)),
      averageMaxDrawdown: average(groupRecords.map((record) => record.maxDrawdown)),
      averageRanking: average(groupRecords.map((record) => record.finalRanking)),
      bestScore: Math.max(...groupRecords.map((record) => record.managerScore)),
      bestReturn: Math.max(...groupRecords.map((record) => record.cumulativeReturn)),
    }))
    .sort((a, b) => b.seasons - a.seasons || b.averageScore - a.averageScore);
};

export const calculateCareerAnalytics = (records: SeasonRecord[]): CareerAnalytics => {
  const totalSeasons = records.length;
  const gradeDistribution = records.reduce<Record<FundManagerGrade, number>>((distribution, record) => {
    distribution[record.managerGrade] += 1;
    return distribution;
  }, emptyGradeDistribution());
  const completedSeasons = records.filter((record) => record.endReason === "completed").length;
  const liquidatedSeasons = records.filter((record) => record.endReason === "liquidated").length;
  const bestSeason = getBestBy(records, (record) => record.managerScore);
  const worstSeason = getWorstBy(records, (record) => record.managerScore);
  const bestReturnSeason = getBestBy(records, (record) => record.cumulativeReturn);
  const worstReturnSeason = getWorstBy(records, (record) => record.cumulativeReturn);
  const fundTypeAnalytics = calculateFundTypeAnalytics(records);
  const mostPlayedFundType = fundTypeAnalytics[0]?.fundTypeName ?? null;
  const repeatFundTypes = fundTypeAnalytics.filter((analytics) => analytics.seasons >= 2);
  const bestFundTypeByAverageScore =
    [...repeatFundTypes].sort((a, b) => b.averageScore - a.averageScore)[0]?.fundTypeName ?? null;
  const bestFundTypeByAverageReturn =
    [...repeatFundTypes].sort((a, b) => b.averageReturn - a.averageReturn)[0]?.fundTypeName ?? null;
  const strategyTagStats = getStrategyTagStats(records);

  return {
    totalSeasons,
    completedSeasons,
    liquidatedSeasons,
    liquidationRate: totalSeasons > 0 ? liquidatedSeasons / totalSeasons : 0,
    averageManagerScore: average(records.map((record) => record.managerScore)),
    bestManagerScore: bestSeason?.managerScore ?? 0,
    worstManagerScore: worstSeason?.managerScore ?? 0,
    averageReturn: average(records.map((record) => record.cumulativeReturn)),
    bestReturn: bestReturnSeason?.cumulativeReturn ?? 0,
    worstReturn: worstReturnSeason?.cumulativeReturn ?? 0,
    averageMaxDrawdown: average(records.map((record) => record.maxDrawdown)),
    averageFinalInvestorConfidence: average(records.map((record) => record.finalInvestorConfidence)),
    averageFinalFundAum: average(records.map((record) => record.finalFundAum)),
    bestSeason,
    worstSeason,
    bestReturnSeason,
    worstReturnSeason,
    mostPlayedFundType,
    bestFundTypeByAverageScore,
    bestFundTypeByAverageReturn,
    gradeDistribution,
    ...strategyTagStats,
  };
};
