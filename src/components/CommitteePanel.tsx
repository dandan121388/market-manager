import { ClipboardCheck, Target } from "lucide-react";
import type { GameState } from "../types";
import { formatDrawdown, formatPercent } from "../utils/format";
import { getProgressTarget, INITIAL_CAPITAL } from "../utils/game";

interface CommitteePanelProps {
  state: GameState;
}

const statusMeta = {
  positive: {
    label: "表现良好",
    className: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  },
  neutral: {
    label: "收益落后",
    className: "border-sky-700/70 bg-sky-950/30 text-sky-200",
  },
  warning: {
    label: "风险警告",
    className: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  },
  critical: {
    label: "严重压力",
    className: "border-rose-700/70 bg-rose-950/30 text-rose-200",
  },
};

export function CommitteePanel({ state }: CommitteePanelProps) {
  const completedDays = state.history.length - 1;
  const progressTarget = getProgressTarget(state.selectedFundType, completedDays);
  const cumulativeReturn = state.portfolioValue / INITIAL_CAPITAL - 1;
  const status = state.committeeStatus ? statusMeta[state.committeeStatus] : null;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-amber-300" />
          <h2 className="text-lg font-semibold text-white">投资委员会评价</h2>
        </div>
        {status ? (
          <span className={`rounded-lg border px-3 py-1 text-sm font-medium ${status.className}`}>
            {status.label}
          </span>
        ) : (
          <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
            等待首评
          </span>
        )}
      </div>

      <p className="mt-3 text-sm text-neutral-500">
        {state.lastCommitteeReviewDay ? `Day ${state.lastCommitteeReviewDay} Review` : "Day 5 First Review"}
      </p>

      <p className="mt-4 text-sm leading-6 text-neutral-200">
        {state.investmentCommitteeComment || "投资委员会将在第 5 个交易日进行首次阶段性评价。"}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Target className="h-4 w-4 text-emerald-300" />
            <span>阶段收益目标</span>
          </div>
          <p className="mt-2 font-mono text-xl font-semibold text-white">
            {formatPercent(progressTarget, { digits: 2 })}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">当前累计收益</p>
          <p
            className={`mt-2 font-mono text-xl font-semibold ${
              cumulativeReturn >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            {formatPercent(cumulativeReturn, { signed: true })}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">当前最大回撤</p>
          <p className="mt-2 font-mono text-xl font-semibold text-amber-200">
            {formatDrawdown(state.maxDrawdown)}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">基金回撤限制</p>
          <p className="mt-2 font-mono text-xl font-semibold text-white">
            {formatPercent(state.selectedFundType.maxDrawdownLimit, { digits: 2 })}
          </p>
        </div>
      </div>
    </section>
  );
}
