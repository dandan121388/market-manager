import { BriefcaseBusiness, CalendarDays, Percent, RotateCcw, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppTabs, type AppTabId } from "./components/AppTabs";
import { FundTypeSelector } from "./components/FundTypeSelector";
import { SeasonSummary } from "./components/SeasonSummary";
import { CareerTab } from "./components/tabs/CareerTab";
import { DashboardTab } from "./components/tabs/DashboardTab";
import { MarketTab } from "./components/tabs/MarketTab";
import { PortfolioTab } from "./components/tabs/PortfolioTab";
import { ResearchTab } from "./components/tabs/ResearchTab";
import { RiskTab } from "./components/tabs/RiskTab";
import type { Allocation, FundType, GameState } from "./types";
import { formatMoney, formatPercent } from "./utils/format";
import {
  advanceTradingDay,
  clearGameState,
  createDemoSeasonState,
  createInitialGameState,
  getAllocationTotal,
  getRankingRows,
  isAllocationValid,
  loadGameState,
  rebalanceToHundred,
  saveGameState,
  TOTAL_TRADING_DAYS,
} from "./utils/game";
import {
  clearSeasonRecords,
  createSeasonRecord,
  getSeasonRecords,
  saveSeasonRecord,
} from "./utils/history";

const tabLabels: Record<AppTabId, string> = {
  dashboard: "Dashboard",
  market: "Market",
  portfolio: "Portfolio",
  risk: "Risk",
  research: "Research",
  career: "Career",
};

function App() {
  const [game, setGame] = useState<GameState | null>(() => loadGameState());
  const [seasonRecords, setSeasonRecords] = useState(() => getSeasonRecords());
  const [activeTab, setActiveTab] = useState<AppTabId>("dashboard");
  const rankingRows = useMemo(() => (game ? getRankingRows(game) : []), [game]);

  useEffect(() => {
    if (game) {
      saveGameState(game);
    }
  }, [game]);

  useEffect(() => {
    if (!game?.isFinished || game.seasonRecordSaved || !game.fundManagerScore || !game.endReason) {
      return;
    }

    const record = createSeasonRecord(game);
    saveSeasonRecord(record);
    setSeasonRecords(getSeasonRecords());
    setGame((current) =>
      current && current.startedAt === game.startedAt
        ? {
            ...current,
            seasonRecordSaved: true,
            updatedAt: new Date().toISOString(),
          }
        : current,
    );
  }, [game]);

  const handleStart = (fundType: FundType) => {
    setActiveTab("dashboard");
    setGame(createInitialGameState(fundType));
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
  };

  const handleReset = () => {
    clearGameState();
    setActiveTab("dashboard");
    setGame(null);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
  };

  const handleClearSeasonRecords = () => {
    clearSeasonRecords();
    setSeasonRecords([]);
  };

  const handleGenerateDemo = () => {
    const demoSeason = createDemoSeasonState();
    const record = createSeasonRecord(demoSeason);

    saveSeasonRecord(record);
    setSeasonRecords(getSeasonRecords());
    setActiveTab("dashboard");
    setGame({
      ...demoSeason,
      seasonRecordSaved: true,
      updatedAt: new Date().toISOString(),
    });
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
  };

  if (!game) {
    return <FundTypeSelector onSelect={handleStart} onGenerateDemo={handleGenerateDemo} />;
  }

  const cumulativeReturn = game.portfolioValue / 1_000_000 - 1;
  const allocationTotal = getAllocationTotal(game.allocation);
  const allocationIsValid = isAllocationValid(game.allocation);
  const currentAnalystPerformance = game.analystPerformance.find(
    (analyst) => analyst.analystType === game.currentResearchReport.analystType,
  );
  const statusText = game.isLiquidated
    ? "Liquidated"
    : game.isFinished
      ? "Season Closed"
      : `Day ${game.currentDay}/${TOTAL_TRADING_DAYS}`;

  const updateAllocation = (allocation: Allocation) => {
    setGame((current) =>
      current
        ? {
            ...current,
            allocation,
            updatedAt: new Date().toISOString(),
          }
        : current,
    );
  };

  const handleNormalize = () => {
    updateAllocation(rebalanceToHundred(game.allocation));
  };

  const handleNextDay = () => {
    setGame((current) => (current ? advanceTradingDay(current) : current));
  };

  const renderActiveTab = () => {
    if (activeTab === "market") {
      return <MarketTab game={game} currentAnalystPerformance={currentAnalystPerformance} />;
    }

    if (activeTab === "portfolio") {
      return (
        <PortfolioTab
          game={game}
          allocationTotal={allocationTotal}
          allocationIsValid={allocationIsValid}
          onAllocationChange={updateAllocation}
          onPreset={updateAllocation}
          onNormalize={handleNormalize}
          onNextDay={handleNextDay}
        />
      );
    }

    if (activeTab === "risk") {
      return <RiskTab game={game} />;
    }

    if (activeTab === "research") {
      return <ResearchTab game={game} currentAnalystPerformance={currentAnalystPerformance} />;
    }

    if (activeTab === "career") {
      return <CareerTab records={seasonRecords} onClear={handleClearSeasonRecords} />;
    }

    return (
      <DashboardTab
        game={game}
        rankingRows={rankingRows}
        onNextDay={handleNextDay}
        onReset={handleReset}
        nextDayDisabled={game.isFinished || !allocationIsValid}
      />
    );
  };

  return (
    <main className="min-h-screen px-4 py-5 text-neutral-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-teal-300">Trading Season</p>
            <h1 className="mt-2 text-4xl font-semibold text-white sm:text-5xl">Market Manager</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300">
              Market Manager is a Football Manager-inspired multi-asset fund management simulation game.
            </p>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-neutral-500">
              一个受 Football Manager 启发的多资产基金经理经营模拟游戏。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-3 text-right shadow-terminal">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Status</p>
              <p className="mt-1 font-mono text-sm text-teal-200">{statusText}</p>
            </div>
            <button
              className="grid h-12 w-12 place-items-center rounded-lg border border-neutral-800 bg-neutral-900/80 text-neutral-300 transition hover:border-rose-400 hover:text-rose-200"
              type="button"
              aria-label="重置游戏"
              title="重置游戏"
              onClick={handleReset}
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>
        </header>

        <section className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-4 shadow-terminal">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <BriefcaseBusiness className="h-4 w-4 text-teal-300" />
              <span>当前基金</span>
            </div>
            <p className="mt-2 font-semibold text-white">{game.selectedFundType.name}</p>
            <p className="mt-1 text-sm text-neutral-500">{game.selectedFundType.style}</p>
          </div>
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-4 shadow-terminal">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <CalendarDays className="h-4 w-4 text-teal-300" />
              <span>交易日</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-white">
              {game.currentDay}/{TOTAL_TRADING_DAYS}
            </p>
          </div>
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-4 shadow-terminal">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Wallet className="h-4 w-4 text-teal-300" />
              <span>组合净值</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-white">{formatMoney(game.portfolioValue)}</p>
          </div>
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-4 shadow-terminal">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Percent className="h-4 w-4 text-teal-300" />
              <span>累计收益率</span>
            </div>
            <p className={cumulativeReturn >= 0 ? "mt-2 font-mono text-2xl font-semibold text-emerald-300" : "mt-2 font-mono text-2xl font-semibold text-rose-300"}>
              {formatPercent(cumulativeReturn, { signed: true })}
            </p>
          </div>
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-4 shadow-terminal">
            <p className="text-sm text-neutral-400">当前 Tab</p>
            <p className="mt-2 font-semibold text-white">
              {game.isFinished ? "Season Summary" : tabLabels[activeTab]}
            </p>
            <p className="mt-1 text-sm text-neutral-500">{game.isFinished ? "赛季已结束" : "日常管理界面"}</p>
          </div>
        </section>

        {game.isFinished ? (
          <SeasonSummary
            state={game}
            rankingRows={rankingRows}
            onReset={handleReset}
            seasonRecords={seasonRecords}
            onClearSeasonRecords={handleClearSeasonRecords}
          />
        ) : (
          <>
            <AppTabs activeTab={activeTab} onChange={setActiveTab} />
            <section className="mt-5">{renderActiveTab()}</section>
          </>
        )}
        <footer className="mt-8 border-t border-neutral-800 pt-5 text-center text-sm text-neutral-500">
          Market Manager v1.0
        </footer>
      </div>
    </main>
  );
}

export default App;
