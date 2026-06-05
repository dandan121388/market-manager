import { Activity, Gem, TrendingDown, TrendingUp } from "lucide-react";
import type { NewsEvent } from "../types";
import { formatRange } from "../utils/format";

interface NewsCardProps {
  news: NewsEvent;
  disabled?: boolean;
}

const toneClasses = {
  positive: "border-emerald-800/80 bg-emerald-950/20 text-emerald-200",
  negative: "border-rose-800/80 bg-rose-950/20 text-rose-200",
  mixed: "border-amber-800/80 bg-amber-950/20 text-amber-200",
  neutral: "border-sky-800/80 bg-sky-950/20 text-sky-200",
};

export function NewsCard({ news, disabled = false }: NewsCardProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Activity className="h-4 w-4 text-teal-300" />
            <span>当日新闻</span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">{disabled ? "赛季已收盘" : news.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">
            {disabled ? "30 个交易日已经全部结算。" : news.summary}
          </p>
        </div>
        <span className={`rounded-lg border px-3 py-2 text-sm font-medium ${toneClasses[news.tone]}`}>
          {disabled ? "Final" : news.signal}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <TrendingUp className="h-4 w-4 text-emerald-300" />
            <span>股票影响区间</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">{formatRange(news.stockRange)}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <TrendingDown className="h-4 w-4 text-amber-300" />
            <span>债券影响区间</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">{formatRange(news.bondRange)}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Gem className="h-4 w-4 text-violet-300" />
            <span>商品影响区间</span>
          </div>
          <p className="mt-2 font-mono text-xl text-white">{formatRange(news.commodityRange)}</p>
        </div>
      </div>
    </section>
  );
}
