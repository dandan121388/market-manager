import { AlertTriangle, Banknote, BriefcaseBusiness, TrendingDown, TrendingUp, Users } from "lucide-react";
import { formatMoney, formatPercent, formatSignedMoney } from "../utils/format";

interface InvestorPanelProps {
  investorConfidence: number;
  fundAum: number;
  lastAumFlow: number;
  lastAumFlowRate: number;
}

const getConfidenceStatus = (value: number) => {
  if (value >= 80) {
    return {
      level: "高度信任",
      description: "投资人对当前基金表现较为满意，后续可能带来资金流入。",
      bar: "bg-emerald-400",
      badge: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
    };
  }

  if (value >= 60) {
    return {
      level: "基本稳定",
      description: "投资人信心保持稳定，但仍会关注后续收益和回撤表现。",
      bar: "bg-teal-300",
      badge: "border-teal-700/70 bg-teal-950/30 text-teal-200",
    };
  }

  if (value >= 40) {
    return {
      level: "开始观望",
      description: "投资人开始关注组合波动，需要改善收益或降低回撤。",
      bar: "bg-amber-300",
      badge: "border-amber-700/70 bg-amber-950/30 text-amber-200",
    };
  }

  if (value >= 20) {
    return {
      level: "赎回压力上升",
      description: "投资人信心明显下降，基金可能面临赎回压力。",
      bar: "bg-orange-400",
      badge: "border-orange-700/70 bg-orange-950/30 text-orange-200",
    };
  }

  return {
    level: "严重信任危机",
    description: "基金表现已严重影响投资人信任，管理人面临较大压力。",
    bar: "bg-rose-400",
    badge: "border-rose-700/70 bg-rose-950/30 text-rose-200",
  };
};

const getAumStatus = (lastAumFlowRate: number, investorConfidence: number) => {
  if (investorConfidence < 20) {
    return "严重赎回压力";
  }

  if (investorConfidence < 40) {
    return "赎回压力上升";
  }

  if (lastAumFlowRate > 0) {
    return "资金净流入";
  }

  if (lastAumFlowRate === 0) {
    return "资金稳定";
  }

  return "轻微赎回";
};

export function InvestorPanel({
  investorConfidence,
  fundAum,
  lastAumFlow,
  lastAumFlowRate,
}: InvestorPanelProps) {
  const confidenceStatus = getConfidenceStatus(investorConfidence);
  const aumStatus = getAumStatus(lastAumFlowRate, investorConfidence);
  const FlowIcon = lastAumFlowRate > 0 ? TrendingUp : lastAumFlowRate < 0 ? TrendingDown : Banknote;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">投资人面板</h2>
        </div>
        <span className={`rounded-lg border px-3 py-1 text-sm font-medium ${confidenceStatus.badge}`}>
          {confidenceStatus.level}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-neutral-400">投资人信心</p>
            <p className="mt-1 font-mono text-4xl font-semibold text-white">{investorConfidence}</p>
          </div>
          <p className="font-mono text-sm text-neutral-500">/ 100</p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-800">
          <div className={`h-full ${confidenceStatus.bar}`} style={{ width: `${investorConfidence}%` }} />
        </div>
        <p className="mt-4 text-sm leading-6 text-neutral-300">{confidenceStatus.description}</p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <BriefcaseBusiness className="h-4 w-4 text-teal-300" />
            <span>当前基金规模</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{formatMoney(fundAum)}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <FlowIcon className="h-4 w-4 text-amber-300" />
            <span>当前资金状态</span>
          </div>
          <p className="mt-2 text-xl font-semibold text-white">{aumStatus}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">当日资金流</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold ${
              lastAumFlow >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            {formatSignedMoney(lastAumFlow)}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">当日资金流比例</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold ${
              lastAumFlowRate >= 0 ? "text-emerald-300" : "text-rose-300"
            }`}
          >
            {formatPercent(lastAumFlowRate, { signed: true })}
          </p>
        </div>
      </div>

      {investorConfidence < 20 ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-800/70 bg-rose-950/30 p-3 text-sm leading-6 text-rose-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          投资人信心已进入危险区间，若跌破 10，基金将被迫清盘。
        </div>
      ) : null}
    </section>
  );
}
