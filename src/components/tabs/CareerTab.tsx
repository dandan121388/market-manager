import { CareerAnalyticsPanel } from "../CareerAnalyticsPanel";
import { CareerHistoryPanel } from "../CareerHistoryPanel";
import type { SeasonRecord } from "../../types";

interface CareerTabProps {
  records: SeasonRecord[];
  onClear: () => void;
}

export function CareerTab({ records, onClear }: CareerTabProps) {
  return (
    <div className="space-y-5">
      <CareerAnalyticsPanel records={records} />
      <CareerHistoryPanel records={records} onClear={onClear} />
    </div>
  );
}
