import { History, Trash2 } from "lucide-react";
import type { FundManagerGrade, SeasonRecord } from "../types";
import { formatDrawdown, formatMoney, formatPercent } from "../utils/format";

interface CareerHistoryPanelProps {
  records: SeasonRecord[];
  onClear: () => void;
}

const endReasonLabels: Record<SeasonRecord["endReason"], string> = {
  completed: "正常完成",
  liquidated: "被迫清盘",
};

const gradeClasses: Record<FundManagerGrade, string> = {
  S: "text-cyan-200",
  A: "text-emerald-200",
  B: "text-teal-200",
  C: "text-amber-200",
  D: "text-orange-200",
  F: "text-rose-200",
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "未知日期";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export function CareerHistoryPanel({ records, onClear }: CareerHistoryPanelProps) {
  const total = records.length;
  const averageScore =
    total > 0 ? records.reduce((sum, record) => sum + record.managerScore, 0) / total : 0;
  const bestRecord = records.reduce<SeasonRecord | null>(
    (best, record) => (!best || record.managerScore > best.managerScore ? record : best),
    null,
  );
  const completedCount = records.filter((record) => record.endReason === "completed").length;
  const liquidatedCount = records.filter((record) => record.endReason === "liquidated").length;
  const recentRecords = records.slice(0, 10);

  const handleClear = () => {
    if (records.length === 0) {
      return;
    }

    if (window.confirm("确定要清空所有历史赛季记录吗？此操作无法撤销。")) {
      onClear();
    }
  };

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">Manager Career History</h2>
        </div>
        <button
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-700 px-3 text-sm text-neutral-300 transition hover:border-rose-400 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
          type="button"
          onClick={handleClear}
          disabled={records.length === 0}
        >
          <Trash2 className="h-4 w-4" />
          Clear History
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">历史赛季总数</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">{total}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">平均评分</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {total > 0 ? averageScore.toFixed(1) : "N/A"}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最佳评分</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white">
            {bestRecord ? bestRecord.managerScore : "N/A"}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">最佳评级</p>
          <p className={`mt-2 text-2xl font-semibold ${bestRecord ? gradeClasses[bestRecord.managerGrade] : "text-white"}`}>
            {bestRecord ? bestRecord.managerGrade : "N/A"}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">正常完成</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-200">{completedCount}</p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">清盘次数</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-rose-200">{liquidatedCount}</p>
        </div>
      </div>

      {records.length === 0 ? (
        <p className="mt-5 rounded-lg border border-neutral-800 bg-black/20 p-4 text-sm text-neutral-300">
          暂无历史赛季记录。完成一个赛季后，将自动生成执教履历。
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {recentRecords.map((record) => (
            <div key={record.id} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{record.fundTypeName}</p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {formatDate(record.createdAt)} / {record.fundStyle} / {endReasonLabels[record.endReason]}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-semibold ${gradeClasses[record.managerGrade]}`}>
                    {record.managerGrade}
                  </p>
                  <p className="text-sm text-neutral-400">{record.managerTitle}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
                <div>
                  <p className="text-xs text-neutral-500">最终收益率</p>
                  <p className={record.cumulativeReturn >= 0 ? "font-mono text-emerald-200" : "font-mono text-rose-200"}>
                    {formatPercent(record.cumulativeReturn, { signed: true })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">最大回撤</p>
                  <p className="font-mono text-amber-200">{formatDrawdown(record.maxDrawdown)}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">最终排名</p>
                  <p className="font-mono text-white">#{record.finalRanking}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">经理评分</p>
                  <p className="font-mono text-white">{record.managerScore}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">解锁成就</p>
                  <p className="font-mono text-yellow-200">{record.unlockedAchievementCount}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">最终规模</p>
                  <p className="font-mono text-white">{formatMoney(record.finalFundAum)}</p>
                </div>
              </div>

              {record.topAchievementTitles.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.topAchievementTitles.map((title) => (
                    <span
                      key={title}
                      className="rounded-lg border border-yellow-700/60 bg-yellow-950/20 px-2 py-1 text-xs text-yellow-100"
                    >
                      {title}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                {(record.strategyTagTitles ?? []).length > 0 ? (
                  record.strategyTagTitles.slice(0, 3).map((title) => (
                    <span
                      key={title}
                      className="rounded-lg border border-violet-700/60 bg-violet-950/20 px-2 py-1 text-xs text-violet-100"
                    >
                      {title}
                    </span>
                  ))
                ) : (
                  <span className="rounded-lg border border-neutral-700 bg-neutral-950/50 px-2 py-1 text-xs text-neutral-400">
                    无明显标签
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {(record.keyTurningPointTitles ?? []).length > 0 ? (
                  record.keyTurningPointTitles.slice(0, 2).map((title) => (
                    <span
                      key={title}
                      className="rounded-lg border border-teal-700/60 bg-teal-950/20 px-2 py-1 text-xs text-teal-100"
                    >
                      {title}
                    </span>
                  ))
                ) : (
                  <span className="rounded-lg border border-neutral-700 bg-neutral-950/50 px-2 py-1 text-xs text-neutral-400">
                    无明显关键事件
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
