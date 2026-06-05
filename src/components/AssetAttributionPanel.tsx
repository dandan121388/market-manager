import { BarChart3, TrendingDown, TrendingUp } from "lucide-react";
import type { AssetAttributionRecord } from "../types";
import { formatPercent } from "../utils/format";
import { getAssetAttributionStats } from "../utils/game";

interface AssetAttributionPanelProps {
  records: AssetAttributionRecord[];
}

const assetRows = [
  { key: "equityContribution", label: "股票", bar: "bg-emerald-400" },
  { key: "bondContribution", label: "债券", bar: "bg-amber-300" },
  { key: "commodityContribution", label: "商品", bar: "bg-violet-300" },
  { key: "cashContribution", label: "现金", bar: "bg-sky-300" },
] as const;

export function AssetAttributionPanel({ records }: AssetAttributionPanelProps) {
  const stats = getAssetAttributionStats(records);
  const latest = stats.latest;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">资产表现归因</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {stats.total} 个交易日
        </span>
      </div>

      {stats.total === 0 || !latest ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">
          暂无归因数据，完成一个交易日后将开始统计资产收益贡献。
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {assetRows.map((asset) => (
              <div key={asset.key} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">{asset.label}今日贡献</p>
                <p className="mt-2 font-mono text-xl font-semibold text-white">
                  {formatPercent(latest[asset.key], { signed: true })}
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-800">
                  <div className={`h-full ${asset.bar}`} style={{ width: `${Math.min(100, Math.abs(latest[asset.key]) * 2000)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {assetRows.map((asset) => (
              <div key={asset.key} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">{asset.label}累计贡献</p>
                <p className="mt-2 font-mono text-xl font-semibold text-white">
                  {formatPercent(stats.cumulative[asset.key], { signed: true })}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-emerald-800/70 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-2 text-sm text-emerald-200">
                <TrendingUp className="h-4 w-4" />
                <span>最大正贡献资产</span>
              </div>
              <p className="mt-2 font-semibold text-white">{stats.maxPositiveAsset.label}</p>
              <p className="mt-1 font-mono text-lg text-emerald-200">
                {formatPercent(stats.maxPositiveAsset.value, { signed: true })}
              </p>
            </div>
            <div className="rounded-lg border border-rose-800/70 bg-rose-950/20 p-4">
              <div className="flex items-center gap-2 text-sm text-rose-200">
                <TrendingDown className="h-4 w-4" />
                <span>最大负贡献资产</span>
              </div>
              <p className="mt-2 font-semibold text-white">{stats.maxNegativeAsset.label}</p>
              <p className="mt-1 font-mono text-lg text-rose-200">
                {formatPercent(stats.maxNegativeAsset.value, { signed: true })}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">总归因交易日数</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">{stats.total}</p>
              <p className="mt-1 text-sm text-neutral-500">
                最近记录：Day {latest.day}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
