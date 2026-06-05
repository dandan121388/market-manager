import { AnalystPerformancePanel } from "../AnalystPerformancePanel";
import { ResearchAccuracyPanel } from "../ResearchAccuracyPanel";
import { ResearchReportCard } from "../ResearchReportCard";
import type { AnalystPerformance, GameState } from "../../types";

interface ResearchTabProps {
  game: GameState;
  currentAnalystPerformance?: AnalystPerformance;
}

export function ResearchTab({ game, currentAnalystPerformance }: ResearchTabProps) {
  return (
    <div className="space-y-5">
      <ResearchReportCard report={game.currentResearchReport} analystPerformance={currentAnalystPerformance} />
      <div className="grid gap-5 xl:grid-cols-2">
        <ResearchAccuracyPanel records={game.researchAccuracyRecords ?? []} />
        <AnalystPerformancePanel performance={game.analystPerformance ?? []} />
      </div>
    </div>
  );
}
