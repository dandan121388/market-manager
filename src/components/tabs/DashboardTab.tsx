import {
  BadgePercent,
  BriefcaseBusiness,
  CalendarDays,
  Gauge,
  Percent,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trophy,
  Wallet,
} from "lucide-react";
import { CommitteePanel } from "../CommitteePanel";
import { Leaderboard } from "../Leaderboard";
import { MetricCard } from "../MetricCard";
import type { GameState, RankingRow } from "../../types";
import { formatDrawdown, formatMoney, formatPercent } from "../../utils/format";
import { getProgressTarget, INITIAL_CAPITAL, TOTAL_TRADING_DAYS } from "../../utils/game";

interface DashboardTabProps {
  game: GameState;
  rankingRows: RankingRow[];
  onNextDay: () => void;
  onReset: () => void;
  nextDayDisabled: boolean;
}

const getManagerStatus = (game: GameState) => {
  const completedDays = Math.max(1, game.history.length - 1);
  const cumulativeReturn = game.portfolioValue / INITIAL_CAPITAL - 1;
  const progressTarget = getProgressTarget(game.selectedFundType, completedDays);
  const drawdownBreached = -game.maxDrawdown < game.selectedFundType.maxDrawdownLimit;

  if (game.investorConfidence < 40) {
    return {
      label: "信心不足",
      detail: "投资人信心偏低，基金面临赎回压力。",
      tone: "negative" as const,
    };
  }

  if (drawdownBreached || game.maxDrawdown > 0.08) {
    return {
      label: "风险偏高",
      detail: "当前回撤或风险暴露偏高，需要控制仓位。",
      tone: "warning" as const,
    };
  }

  if (cumulativeReturn < progressTarget) {
    return {
      label: "收益落后",
      detail: "当前收益进度落后，需要提升资产配置效率。",
      tone: "warning" as const,
    };
  }

  return {
    label: "表现良好",
    detail: "当前收益和风险控制处于较好状态。",
    tone: "positive" as const,
  };
};

export function DashboardTab({ game, rankingRows, onNextDay, onReset, nextDayDisabled }: DashboardTabProps) {
  const playerRank = rankingRows.find((row) => row.isPlayer)?.rank ?? rankingRows.length;
  const cumulativeReturn = game.portfolioValue / INITIAL_CAPITAL - 1;
  const status = getManagerStatus(game);

  return (
    <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <MetricCard
          title="当前交易日"
          value={`${game.currentDay}/${TOTAL_TRADING_DAYS}`}
          detail={`${game.history.length - 1} 天已结算`}
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <MetricCard
          title="当前组合净值"
          value={formatMoney(game.portfolioValue)}
          detail="初始资金 1,000,000"
          icon={<Wallet className="h-5 w-5" />}
          tone="positive"
        />
        <MetricCard
          title="累计收益率"
          value={formatPercent(cumulativeReturn, { signed: true })}
          detail={game.lastCompleted ? `上一日 ${formatPercent(game.lastCompleted.dailyReturn, { signed: true })}` : "等待首日结算"}
          icon={<Percent className="h-5 w-5" />}
          tone={cumulativeReturn >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          title="最大回撤"
          value={formatDrawdown(game.maxDrawdown)}
          detail="基于组合净值高点"
          icon={<ShieldAlert className="h-5 w-5" />}
          tone={game.maxDrawdown > 0.08 ? "negative" : "warning"}
        />
        <MetricCard
          title="当前排名"
          value={`#${playerRank}`}
          detail={`共 ${rankingRows.length} 只基金`}
          icon={<Trophy className="h-5 w-5" />}
          tone={playerRank <= 2 ? "positive" : "neutral"}
        />
        <MetricCard
          title="经理当前状态"
          value={status.label}
          detail={status.detail}
          icon={<Gauge className="h-5 w-5" />}
          tone={status.tone}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="基金类型"
          value={game.selectedFundType.name}
          detail={game.selectedFundType.description}
          icon={<BriefcaseBusiness className="h-5 w-5" />}
        />
        <MetricCard
          title="基金风格"
          value={game.selectedFundType.style}
          detail="开局选择的产品定位"
          icon={<Shield className="h-5 w-5" />}
        />
        <MetricCard
          title="收益目标"
          value={formatPercent(game.selectedFundType.returnTarget, { digits: 1 })}
          detail="30 日赛季目标"
          icon={<BadgePercent className="h-5 w-5" />}
          tone="positive"
        />
        <MetricCard
          title="最大回撤限制"
          value={formatPercent(game.selectedFundType.maxDrawdownLimit, { digits: 1 })}
          detail="基金类型约束"
          icon={<ShieldAlert className="h-5 w-5" />}
          tone="warning"
        />
      </section>

      <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">操作区</h2>
            <p className="mt-1 text-sm text-neutral-400">{status.detail}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-neutral-700 px-4 text-sm font-medium text-neutral-200 transition hover:border-rose-400 hover:text-rose-200"
              type="button"
              onClick={onReset}
            >
              <RotateCcw className="h-4 w-4" />
              Restart Game
            </button>
            <button
              className="inline-flex h-11 items-center rounded-lg bg-teal-400 px-5 text-sm font-semibold text-neutral-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
              type="button"
              disabled={nextDayDisabled}
              onClick={onNextDay}
            >
              Next Day
            </button>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0">
          <CommitteePanel state={game} />
        </div>
        <div className="min-w-0">
          <Leaderboard rows={rankingRows} />
        </div>
      </div>
    </div>
  );
}
