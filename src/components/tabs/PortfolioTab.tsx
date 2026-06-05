import { BarChart3 } from "lucide-react";
import { AllocationPanel } from "../AllocationPanel";
import { AssetAttributionPanel } from "../AssetAttributionPanel";
import { NavChart } from "../NavChart";
import type { Allocation, GameState } from "../../types";
import { formatPercent } from "../../utils/format";

interface PortfolioTabProps {
  game: GameState;
  allocationTotal: number;
  allocationIsValid: boolean;
  onAllocationChange: (allocation: Allocation) => void;
  onPreset: (allocation: Allocation) => void;
  onNormalize: () => void;
  onNextDay: () => void;
}

const assetPriceRows = [
  { key: "stock", label: "股票指数" },
  { key: "bond", label: "债券指数" },
  { key: "commodity", label: "商品指数" },
  { key: "cash", label: "现金指数" },
] as const;

const assetReturnRows = [
  { key: "stockReturn", label: "股票" },
  { key: "bondReturn", label: "债券" },
  { key: "commodityReturn", label: "商品" },
  { key: "cashReturn", label: "现金" },
] as const;

export function PortfolioTab({
  game,
  allocationTotal,
  allocationIsValid,
  onAllocationChange,
  onPreset,
  onNormalize,
  onNextDay,
}: PortfolioTabProps) {
  const lastCompleted = game.lastCompleted;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <AllocationPanel
          allocation={game.allocation}
          total={allocationTotal}
          isValid={allocationIsValid}
          disabled={game.isFinished}
          onChange={onAllocationChange}
          onPreset={onPreset}
          onNormalize={onNormalize}
          onNextDay={onNextDay}
        />
        <NavChart history={game.history} />
      </div>

      <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">资产价格与上一交易日表现</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {assetPriceRows.map((asset) => (
            <div key={asset.key} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">{asset.label}</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {game.assetPrices[asset.key].toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        {lastCompleted ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {assetReturnRows.map((asset) => (
              <div key={asset.key} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">上一日{asset.label}收益</p>
                <p className="mt-2 font-mono text-xl font-semibold text-white">
                  {formatPercent(lastCompleted[asset.key], { signed: true })}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-lg border border-neutral-800 bg-black/20 p-4 text-sm text-neutral-300">
            暂无上一交易日表现，完成一个交易日后将显示资产指数和收益。
          </p>
        )}
      </section>

      <AssetAttributionPanel records={game.assetAttributionRecords ?? []} />
    </div>
  );
}
