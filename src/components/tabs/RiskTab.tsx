import { AlertTriangle, Banknote, ShieldAlert, Users } from "lucide-react";
import { InvestorPanel } from "../InvestorPanel";
import { MetricCard } from "../MetricCard";
import { RiskAttributionPanel } from "../RiskAttributionPanel";
import type { GameState } from "../../types";
import { formatDrawdown, formatMoney, formatPercent, formatSignedMoney } from "../../utils/format";

interface RiskTabProps {
  game: GameState;
}

export function RiskTab({ game }: RiskTabProps) {
  return (
    <div className="space-y-5">
      {game.investorConfidence < 20 ? (
        <section className="rounded-lg border border-rose-700/70 bg-rose-950/25 p-5 shadow-terminal">
          <div className="flex items-center gap-2 text-rose-100">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-lg font-semibold">清盘风险提示</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-rose-100">
            投资人信心已进入危险区间，若跌破 10，基金将被迫清盘。
          </p>
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="最大回撤"
          value={formatDrawdown(game.maxDrawdown)}
          detail={`限制 ${formatPercent(game.selectedFundType.maxDrawdownLimit, { digits: 1 })}`}
          icon={<ShieldAlert className="h-5 w-5" />}
          tone={-game.maxDrawdown < game.selectedFundType.maxDrawdownLimit ? "negative" : "warning"}
        />
        <MetricCard
          title="投资人信心"
          value={`${game.investorConfidence}`}
          detail="0 到 100"
          icon={<Users className="h-5 w-5" />}
          tone={game.investorConfidence >= 60 ? "positive" : game.investorConfidence < 40 ? "negative" : "warning"}
        />
        <MetricCard
          title="基金规模"
          value={formatMoney(game.fundAum)}
          detail="只反映申购赎回"
          icon={<Banknote className="h-5 w-5" />}
          tone={game.lastAumFlowRate < 0 ? "negative" : "positive"}
        />
        <MetricCard
          title="当日资金流"
          value={formatSignedMoney(game.lastAumFlow)}
          detail={formatPercent(game.lastAumFlowRate, { signed: true })}
          icon={<Banknote className="h-5 w-5" />}
          tone={game.lastAumFlowRate < 0 ? "negative" : game.lastAumFlowRate > 0 ? "positive" : "neutral"}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <InvestorPanel
          investorConfidence={game.investorConfidence}
          fundAum={game.fundAum}
          lastAumFlow={game.lastAumFlow}
          lastAumFlowRate={game.lastAumFlowRate}
        />
        <RiskAttributionPanel history={game.riskAttributionHistory ?? []} />
      </div>
    </div>
  );
}
