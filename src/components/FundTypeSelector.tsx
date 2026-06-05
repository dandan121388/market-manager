import { ArrowRight, BadgePercent, LineChart, PlayCircle, Shield, Target, WalletCards } from "lucide-react";
import { HowToPlayPanel } from "./HowToPlayPanel";
import type { FundType } from "../types";
import { FUND_TYPES } from "../utils/game";
import { formatPercent } from "../utils/format";

interface FundTypeSelectorProps {
  onSelect: (fundType: FundType) => void;
  onGenerateDemo: () => void;
}

const icons = {
  "equity-growth": LineChart,
  "bond-stable": Shield,
  "multi-asset": WalletCards,
  "absolute-return": Target,
};

export function FundTypeSelector({ onSelect, onGenerateDemo }: FundTypeSelectorProps) {
  return (
    <main className="min-h-screen px-4 py-6 text-neutral-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col justify-center">
        <header className="mb-7">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-teal-300">Manager Mandate</p>
          <h1 className="mt-2 text-4xl font-semibold text-white sm:text-5xl">Market Manager</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300">
            Market Manager is a Football Manager-inspired multi-asset fund management simulation game.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-400">
            一个受 Football Manager 启发的多资产基金经理经营模拟游戏。选择基金类型后开启 30 个交易日赛季，不同类型有不同收益目标、回撤限制和产品风格。
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-teal-500/70 bg-teal-950/30 px-4 text-sm font-semibold text-teal-100 transition hover:border-teal-300 hover:bg-teal-900/40 sm:w-auto"
              type="button"
              onClick={onGenerateDemo}
            >
              <PlayCircle className="h-4 w-4" />
              Generate Demo Season
            </button>
          </div>
        </header>

        <div className="mb-5">
          <HowToPlayPanel />
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          {FUND_TYPES.map((fundType) => {
            const Icon = icons[fundType.id];

            return (
              <button
                key={fundType.id}
                className="group rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 text-left shadow-terminal transition hover:border-teal-400 hover:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-teal-300"
                type="button"
                onClick={() => onSelect(fundType)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-white/5 text-teal-200">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-lg border border-white/10 bg-black/20 px-3 py-1 text-sm text-neutral-300">
                    {fundType.style}
                  </span>
                </div>

                <h2 className="mt-5 text-2xl font-semibold text-white">{fundType.name}</h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-neutral-300">{fundType.description}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <BadgePercent className="h-4 w-4 text-emerald-300" />
                      <span>收益目标</span>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-semibold text-white">
                      {formatPercent(fundType.returnTarget, { digits: 1 })}
                    </p>
                  </div>
                  <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <Shield className="h-4 w-4 text-amber-300" />
                      <span>回撤红线</span>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-semibold text-white">
                      {formatPercent(fundType.maxDrawdownLimit, { digits: 1 })}
                    </p>
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 font-semibold text-teal-200 transition group-hover:text-teal-100">
                  开始管理
                  <ArrowRight className="h-5 w-5" />
                </div>
              </button>
            );
          })}
        </section>

        <footer className="mt-8 border-t border-neutral-800 pt-5 text-center text-sm text-neutral-500">
          Market Manager v1.0
        </footer>
      </div>
    </main>
  );
}
