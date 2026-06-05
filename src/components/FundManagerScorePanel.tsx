import { Award, BarChart3, Shield, Trophy, Users, Wallet } from "lucide-react";
import type { FundManagerGrade, FundManagerScore } from "../types";

interface FundManagerScorePanelProps {
  score: FundManagerScore | null;
}

const gradeClasses: Record<FundManagerGrade, string> = {
  S: "border-cyan-400/70 bg-cyan-950/40 text-cyan-100",
  A: "border-emerald-500/70 bg-emerald-950/40 text-emerald-100",
  B: "border-teal-600/70 bg-teal-950/35 text-teal-100",
  C: "border-amber-500/70 bg-amber-950/35 text-amber-100",
  D: "border-orange-600/70 bg-orange-950/35 text-orange-100",
  F: "border-rose-600/70 bg-rose-950/40 text-rose-100",
};

const scoreRows = [
  { key: "returnScore", label: "收益得分", max: 30, icon: BarChart3 },
  { key: "riskScore", label: "风险得分", max: 25, icon: Shield },
  { key: "confidenceScore", label: "投资人信心得分", max: 20, icon: Users },
  { key: "aumScore", label: "基金规模得分", max: 10, icon: Wallet },
  { key: "rankingScore", label: "排名得分", max: 15, icon: Trophy },
] as const;

export function FundManagerScorePanel({ score }: FundManagerScorePanelProps) {
  if (!score) {
    return (
      <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-300">基金经理评分</p>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-400">
          赛季结束后将生成基金经理综合评分。
        </p>
      </section>
    );
  }

  return (
    <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-neutral-300">
            <Award className="h-5 w-5 text-cyan-200" />
            基金经理评分
          </div>
          <h3 className="mt-3 text-2xl font-semibold text-white">{score.title}</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-300">{score.summary}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-white/10 bg-neutral-950/70 px-5 py-4 text-right">
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Total Score</p>
            <p className="mt-1 font-mono text-4xl font-semibold text-white">{score.totalScore}</p>
            <p className="text-sm text-neutral-500">/ 100</p>
          </div>
          <div className={`grid h-24 w-24 place-items-center rounded-lg border text-5xl font-semibold ${gradeClasses[score.grade]}`}>
            {score.grade}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {scoreRows.map((row) => {
          const value = score[row.key];
          const Icon = row.icon;

          return (
            <div key={row.key} className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-neutral-400">{row.label}</p>
                <Icon className="h-4 w-4 text-neutral-500" />
              </div>
              <p className="mt-2 font-mono text-xl font-semibold text-white">
                {value}/{row.max}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-800">
                <div
                  className="h-full bg-cyan-300"
                  style={{ width: `${Math.min(100, (value / row.max) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
