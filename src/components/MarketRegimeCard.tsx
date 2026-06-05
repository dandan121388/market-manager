import { Activity, Gauge, Gem, TrendingDown, TrendingUp } from "lucide-react";
import type { MarketRegime, MarketRegimeBias, VolatilityLevel } from "../types";
import { formatPercent } from "../utils/format";

interface MarketRegimeCardProps {
  regime: MarketRegime;
}

const biasLabels: Record<MarketRegimeBias, string> = {
  positive: "偏正面",
  neutral: "中性",
  negative: "偏负面",
};

const volatilityLabels: Record<VolatilityLevel, string> = {
  low: "低波动",
  medium: "中等波动",
  high: "高波动",
};

const biasClasses: Record<MarketRegimeBias, string> = {
  positive: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  neutral: "border-neutral-700 bg-black/20 text-neutral-300",
  negative: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

const volatilityClasses: Record<VolatilityLevel, string> = {
  low: "border-sky-700/70 bg-sky-950/30 text-sky-200",
  medium: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  high: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

export function MarketRegimeCard({ regime }: MarketRegimeCardProps) {
  return (
    <section className="rounded-lg border border-indigo-900/70 bg-indigo-950/15 p-5 shadow-terminal">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-indigo-200">
            <Activity className="h-4 w-4" />
            <span>市场环境</span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">{regime.name}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">{regime.description}</p>
        </div>
        <span className={`rounded-lg border px-3 py-2 text-sm font-medium ${volatilityClasses[regime.volatilityLevel]}`}>
          {volatilityLabels[regime.volatilityLevel]}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <TrendingUp className="h-4 w-4 text-emerald-300" />
            <span>股票偏向</span>
          </div>
          <p className={`mt-3 inline-flex rounded-lg border px-3 py-1 font-medium ${biasClasses[regime.equityBias]}`}>
            {biasLabels[regime.equityBias]}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <TrendingDown className="h-4 w-4 text-amber-300" />
            <span>债券偏向</span>
          </div>
          <p className={`mt-3 inline-flex rounded-lg border px-3 py-1 font-medium ${biasClasses[regime.bondBias]}`}>
            {biasLabels[regime.bondBias]}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gem className="h-4 w-4 text-violet-300" />
            <span>商品偏向</span>
          </div>
          <p className={`mt-3 inline-flex rounded-lg border px-3 py-1 font-medium ${biasClasses[regime.commodityBias]}`}>
            {biasLabels[regime.commodityBias]}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gauge className="h-4 w-4 text-sky-300" />
            <span>股票收益修正</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">
            {formatPercent(regime.equityReturnModifier, { signed: true })}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gauge className="h-4 w-4 text-violet-300" />
            <span>债券收益修正</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">
            {formatPercent(regime.bondReturnModifier, { signed: true })}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gauge className="h-4 w-4 text-violet-300" />
            <span>商品收益修正</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">
            {formatPercent(regime.commodityReturnModifier, { signed: true })}
          </p>
        </div>
      </div>
    </section>
  );
}
