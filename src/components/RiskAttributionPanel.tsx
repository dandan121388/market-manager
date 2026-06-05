import { AlertTriangle, Gauge, ShieldCheck } from "lucide-react";
import type { RiskAttributionSnapshot, RiskLevel, RiskSource } from "../types";
import { formatPercent } from "../utils/format";
import { getRiskAttributionStats } from "../utils/game";

interface RiskAttributionPanelProps {
  history: RiskAttributionSnapshot[];
}

const riskLevelLabels: Record<RiskLevel, string> = {
  low: "低风险",
  medium: "中等风险",
  high: "高风险",
  extreme: "极高风险",
};

const riskLevelClasses: Record<RiskLevel, string> = {
  low: "border-emerald-700/70 bg-emerald-950/30 text-emerald-200",
  medium: "border-amber-700/70 bg-amber-950/30 text-amber-200",
  high: "border-orange-700/70 bg-orange-950/30 text-orange-200",
  extreme: "border-rose-700/70 bg-rose-950/30 text-rose-200",
};

const assetRows: Array<{
  key: keyof Pick<
    RiskAttributionSnapshot,
    "equityRiskShare" | "bondRiskShare" | "commodityRiskShare" | "cashRiskShare"
  >;
  label: string;
  bar: string;
}> = [
  { key: "equityRiskShare", label: "股票风险贡献", bar: "bg-emerald-400" },
  { key: "bondRiskShare", label: "债券风险贡献", bar: "bg-amber-300" },
  { key: "commodityRiskShare", label: "商品风险贡献", bar: "bg-violet-300" },
  { key: "cashRiskShare", label: "现金风险贡献", bar: "bg-sky-300" },
];

export function RiskAttributionPanel({ history }: RiskAttributionPanelProps) {
  const stats = getRiskAttributionStats(history);
  const latest = stats.latest;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-amber-300" />
          <h2 className="text-lg font-semibold text-white">风险归因</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          {stats.total} 个交易日
        </span>
      </div>

      {!latest ? (
        <p className="mt-4 text-sm leading-6 text-neutral-300">
          暂无风险归因数据，完成一个交易日后将开始统计组合风险来源。
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">当前总风险分数</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-white">
                {latest.totalRiskScore.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">当前风险等级</p>
              <p className={`mt-2 inline-flex rounded-lg border px-3 py-1 font-medium ${riskLevelClasses[latest.riskLevel]}`}>
                {riskLevelLabels[latest.riskLevel]}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">最大风险来源</p>
              <p className="mt-2 text-xl font-semibold text-white">
                {latest.largestRiskSource ? stats.labels[latest.largestRiskSource as RiskSource] : "暂无"}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <p className="text-sm text-neutral-400">集中暴露</p>
              <p className={latest.concentrationWarning ? "mt-2 font-semibold text-rose-300" : "mt-2 font-semibold text-emerald-300"}>
                {latest.concentrationWarning ? "存在" : "未触发"}
              </p>
            </div>
          </div>

          <div
            className={`mt-5 rounded-lg border p-4 text-sm leading-6 ${
              latest.concentrationWarning
                ? "border-rose-800/70 bg-rose-950/20 text-rose-100"
                : "border-emerald-800/70 bg-emerald-950/20 text-emerald-100"
            }`}
          >
            <div className="flex items-center gap-2">
              {latest.concentrationWarning ? <AlertTriangle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
              <span>
                {latest.concentrationWarning
                  ? "当前组合风险过度集中于单一资产，需要关注回撤风险。"
                  : "当前组合风险来源相对分散。"}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {assetRows.map((asset) => (
              <div key={asset.key} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
                <p className="text-sm text-neutral-400">{asset.label}</p>
                <p className="mt-2 font-mono text-xl font-semibold text-white">
                  {formatPercent(latest[asset.key])}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-800">
                  <div className={`h-full ${asset.bar}`} style={{ width: `${Math.min(100, latest[asset.key] * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
