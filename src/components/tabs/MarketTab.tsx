import { EventLogPanel } from "../EventLogPanel";
import { MarketRegimeCard } from "../MarketRegimeCard";
import { NewsCard } from "../NewsCard";
import { ResearchReportCard } from "../ResearchReportCard";
import type { AnalystPerformance, GameState } from "../../types";

interface MarketTabProps {
  game: GameState;
  currentAnalystPerformance?: AnalystPerformance;
}

export function MarketTab({ game, currentAnalystPerformance }: MarketTabProps) {
  return (
    <div className="space-y-5">
      <MarketRegimeCard regime={game.currentMarketRegime} />
      <div className="grid gap-5 xl:grid-cols-2">
        <NewsCard news={game.pendingNews} disabled={game.isFinished} />
        <ResearchReportCard report={game.currentResearchReport} analystPerformance={currentAnalystPerformance} />
      </div>
      <EventLogPanel logs={game.seasonEventLogs ?? []} />
    </div>
  );
}
