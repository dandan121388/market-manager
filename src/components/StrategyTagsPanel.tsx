import { Tags } from "lucide-react";
import type { StrategyTag, StrategyTagCategory } from "../types";

interface StrategyTagsPanelProps {
  strategyTags: StrategyTag[];
}

const categoryLabels: Record<StrategyTagCategory, string> = {
  return: "收益风格",
  risk: "风险风格",
  allocation: "资产配置",
  research: "研究判断",
  investor: "投资人关系",
  style: "综合风格",
  failure: "失败特征",
};

const categoryClasses: Record<StrategyTagCategory, string> = {
  return: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  risk: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  allocation: "border-violet-700/70 bg-violet-950/30 text-violet-200",
  research: "border-sky-700/70 bg-sky-950/30 text-sky-200",
  investor: "border-cyan-700/70 bg-cyan-950/30 text-cyan-200",
  style: "border-teal-700/70 bg-teal-950/30 text-teal-200",
  failure: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

export function StrategyTagsPanel({ strategyTags }: StrategyTagsPanelProps) {
  return (
    <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tags className="h-5 w-5 text-violet-200" />
          <p className="text-sm font-medium text-neutral-300">本赛季策略画像</p>
        </div>
        <span className="rounded-lg border border-violet-700/60 bg-violet-950/20 px-3 py-1 font-mono text-sm text-violet-100">
          {strategyTags.length} Tags
        </span>
      </div>

      {strategyTags.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">本赛季暂无明显策略特征。</p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {strategyTags.map((tag) => (
            <div key={tag.id} className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold text-white">{tag.title}</p>
                <span className={`rounded-lg border px-2 py-1 text-xs font-medium ${categoryClasses[tag.category]}`}>
                  {categoryLabels[tag.category]}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-neutral-300">{tag.description}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
