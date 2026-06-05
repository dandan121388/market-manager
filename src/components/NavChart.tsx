import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DayRecord } from "../types";
import { INITIAL_CAPITAL } from "../utils/game";
import { formatMoney, formatPercent } from "../utils/format";

interface NavChartProps {
  history: DayRecord[];
}

interface ChartPoint {
  day: number;
  nav: number;
  cumulativeReturn: number;
}

const chartData = (history: DayRecord[]): ChartPoint[] =>
  history.map((record) => ({
    day: record.day,
    nav: record.nav,
    cumulativeReturn: record.nav / INITIAL_CAPITAL - 1,
  }));

export function NavChart({ history }: NavChartProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-400">Portfolio NAV</p>
          <h2 className="mt-1 text-lg font-semibold text-white">组合净值曲线</h2>
        </div>
        <span className="rounded-lg border border-neutral-800 bg-black/20 px-3 py-2 font-mono text-sm text-teal-200">
          {history.length - 1}/30
        </span>
      </div>

      <div className="mt-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData(history)} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="navFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#27272a" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="day"
              stroke="#71717a"
              tickLine={false}
              axisLine={false}
              tickFormatter={(day) => `D${day}`}
            />
            <YAxis
              width={72}
              stroke="#71717a"
              tickLine={false}
              axisLine={false}
              domain={["dataMin - 5000", "dataMax + 5000"]}
              tickFormatter={(value) => `${(Number(value) / INITIAL_CAPITAL).toFixed(2)}x`}
            />
            <Tooltip
              cursor={{ stroke: "#14b8a6", strokeDasharray: "4 4" }}
              contentStyle={{
                background: "#0a0a0a",
                border: "1px solid #27272a",
                borderRadius: 8,
                color: "#f4f4f5",
              }}
              formatter={(value, name, props) => {
                if (name === "nav") {
                  return [`${formatMoney(Number(value))}`, "组合净值"];
                }

                return [formatPercent(Number(props.payload.cumulativeReturn), { signed: true }), "累计收益"];
              }}
              labelFormatter={(label) => `交易日 ${label}`}
            />
            <Area
              type="monotone"
              dataKey="nav"
              stroke="#2dd4bf"
              strokeWidth={3}
              fill="url(#navFill)"
              activeDot={{ r: 5, fill: "#facc15", stroke: "#0a0a0a", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
