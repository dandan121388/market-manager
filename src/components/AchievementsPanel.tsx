import { Award, BadgeCheck } from "lucide-react";
import type { Achievement, AchievementCategory } from "../types";

interface AchievementsPanelProps {
  achievements: Achievement[];
}

const categoryLabels: Record<AchievementCategory, string> = {
  return: "收益表现",
  risk: "风险控制",
  investor: "投资人关系",
  aum: "基金规模",
  ranking: "排名表现",
  asset: "资产配置",
  research: "研究判断",
  failure: "失败案例",
};

const categoryClasses: Record<AchievementCategory, string> = {
  return: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  risk: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  investor: "border-cyan-700/70 bg-cyan-950/30 text-cyan-200",
  aum: "border-teal-700/70 bg-teal-950/30 text-teal-200",
  ranking: "border-yellow-700/70 bg-yellow-950/30 text-yellow-200",
  asset: "border-violet-700/70 bg-violet-950/30 text-violet-200",
  research: "border-sky-700/70 bg-sky-950/30 text-sky-200",
  failure: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

export function AchievementsPanel({ achievements }: AchievementsPanelProps) {
  const unlockedAchievements = achievements.filter((achievement) => achievement.unlocked);

  return (
    <section className="mt-5 rounded-lg border border-white/10 bg-black/20 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-200" />
          <p className="text-sm font-medium text-neutral-300">Manager Badges</p>
        </div>
        <div className="rounded-lg border border-yellow-700/60 bg-yellow-950/20 px-4 py-2 text-right">
          <p className="text-xs uppercase tracking-[0.18em] text-yellow-500/80">Unlocked</p>
          <p className="font-mono text-2xl font-semibold text-yellow-100">
            {unlockedAchievements.length}
          </p>
        </div>
      </div>

      {unlockedAchievements.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">
          本赛季暂无成就解锁，建议优化收益、回撤和投资人信心表现。
        </p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {unlockedAchievements.map((achievement) => (
            <div key={achievement.id} className="rounded-lg border border-white/10 bg-neutral-950/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{achievement.title}</p>
                  <p className="mt-2 text-sm leading-6 text-neutral-300">{achievement.description}</p>
                </div>
                <BadgeCheck className="h-5 w-5 shrink-0 text-yellow-200" />
              </div>
              <span
                className={`mt-4 inline-flex rounded-lg border px-3 py-1 text-xs font-medium ${
                  categoryClasses[achievement.category]
                }`}
              >
                {categoryLabels[achievement.category]}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
