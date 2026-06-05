import { Trophy } from "lucide-react";
import type { RankingRow } from "../types";
import { formatDrawdown, formatMoney, formatPercent } from "../utils/format";

interface LeaderboardProps {
  rows: RankingRow[];
}

export function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-300" />
          <h2 className="text-lg font-semibold text-white">虚拟基金排行榜</h2>
        </div>
        <span className="text-sm text-neutral-500">按净值排序</span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[720px] border-separate border-spacing-y-2 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.16em] text-neutral-500">
              <th className="px-3 py-2">Rank</th>
              <th className="px-3 py-2">Fund</th>
              <th className="px-3 py-2">Style</th>
              <th className="px-3 py-2 text-right">NAV</th>
              <th className="px-3 py-2 text-right">Return</th>
              <th className="px-3 py-2 text-right">MDD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={
                  row.isPlayer
                    ? "bg-teal-400/10 text-white outline outline-1 outline-teal-400/40"
                    : "bg-black/20 text-neutral-300"
                }
              >
                <td className="rounded-l-lg px-3 py-3 font-mono text-base font-semibold">#{row.rank}</td>
                <td className="px-3 py-3 font-medium">{row.name}</td>
                <td className="px-3 py-3 text-neutral-400">{row.style}</td>
                <td className="px-3 py-3 text-right font-mono">{formatMoney(row.nav)}</td>
                <td
                  className={`px-3 py-3 text-right font-mono ${
                    row.cumulativeReturn >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {formatPercent(row.cumulativeReturn, { signed: true })}
                </td>
                <td className="rounded-r-lg px-3 py-3 text-right font-mono text-amber-200">
                  {formatDrawdown(row.maxDrawdown)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
