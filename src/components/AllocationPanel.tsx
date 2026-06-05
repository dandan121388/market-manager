import { ArrowRight, Gem, RefreshCw, Scale, Shield, SlidersHorizontal, TrendingUp, Wallet } from "lucide-react";
import type { Allocation, AssetKey } from "../types";
import { getRiskRating } from "../utils/game";

interface AllocationPanelProps {
  allocation: Allocation;
  total: number;
  isValid: boolean;
  disabled: boolean;
  onChange: (allocation: Allocation) => void;
  onPreset: (allocation: Allocation) => void;
  onNormalize: () => void;
  onNextDay: () => void;
}

const fields: Array<{
  key: AssetKey;
  label: string;
  icon: typeof TrendingUp;
  bar: string;
}> = [
  { key: "stock", label: "股票", icon: TrendingUp, bar: "bg-emerald-400" },
  { key: "bond", label: "债券", icon: Shield, bar: "bg-amber-300" },
  { key: "commodity", label: "商品", icon: Gem, bar: "bg-violet-300" },
  { key: "cash", label: "现金", icon: Wallet, bar: "bg-sky-300" },
];

const presets: Array<{ label: string; icon: typeof Scale; allocation: Allocation }> = [
  { label: "均衡", icon: Scale, allocation: { stock: 40, bond: 30, commodity: 10, cash: 20 } },
  { label: "进攻", icon: TrendingUp, allocation: { stock: 65, bond: 15, commodity: 10, cash: 10 } },
  { label: "稳守", icon: Shield, allocation: { stock: 22, bond: 58, commodity: 8, cash: 12 } },
  { label: "现金", icon: Wallet, allocation: { stock: 16, bond: 22, commodity: 7, cash: 55 } },
];

export function AllocationPanel({
  allocation,
  total,
  isValid,
  disabled,
  onChange,
  onPreset,
  onNormalize,
  onNextDay,
}: AllocationPanelProps) {
  const updateAsset = (key: AssetKey, value: number) => {
    onChange({
      ...allocation,
      [key]: Math.min(100, Math.max(0, value)),
    });
  };

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">资产配置</h2>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-neutral-400">风险</span>
          <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 font-medium text-white">
            {getRiskRating(allocation)}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {fields.map((field) => {
          const Icon = field.icon;
          const value = allocation[field.key];

          return (
            <div key={field.key}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-medium text-neutral-200" htmlFor={field.key}>
                  <Icon className="h-4 w-4 text-neutral-400" />
                  {field.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={field.key}
                    aria-label={`${field.label}配置比例`}
                    className="h-10 w-24 rounded-lg border border-neutral-700 bg-black/30 px-3 text-right font-mono text-white outline-none transition focus:border-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    disabled={disabled}
                    value={value}
                    onChange={(event) => updateAsset(field.key, Number(event.target.value) || 0)}
                  />
                  <span className="w-5 text-sm text-neutral-500">%</span>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                <div className={`h-full ${field.bar}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800 pt-4">
        <div>
          <p className="text-sm text-neutral-400">合计</p>
          <p className={`font-mono text-2xl font-semibold ${isValid ? "text-emerald-300" : "text-rose-300"}`}>
            {total.toFixed(1)}%
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-neutral-700 px-3 text-sm font-medium text-neutral-200 transition hover:border-teal-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={disabled}
          onClick={onNormalize}
        >
          <RefreshCw className="h-4 w-4" />
          归一
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {presets.map((preset) => {
          const Icon = preset.icon;

          return (
            <button
              key={preset.label}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-black/20 px-3 text-sm text-neutral-300 transition hover:border-teal-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={disabled}
              onClick={() => onPreset(preset.allocation)}
            >
              <Icon className="h-4 w-4" />
              {preset.label}
            </button>
          );
        })}
      </div>

      <button
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-teal-400 px-4 font-semibold text-neutral-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
        type="button"
        disabled={disabled || !isValid}
        onClick={onNextDay}
      >
        Next Day
        <ArrowRight className="h-5 w-5" />
      </button>
    </section>
  );
}
