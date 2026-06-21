import { Card, Title, LineChart } from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface PerformanceChartProps {
  rows: DailyTableRow[];
}

export function PerformanceChart({ rows }: PerformanceChartProps) {
  const chartData = rows.map((r) => ({
    date: r.date,
    "Response Time (min)": r.avg_response_time_min,
    "Deal Cycle (days)": r.avg_deal_cycle_days,
    "Resolution (hrs)": r.support_avg_resolution_hours,
  }));

  return (
    <Card>
      <Title>Performance Trends</Title>
      <LineChart
        className="mt-4 h-72"
        data={chartData}
        index="date"
        categories={["Response Time (min)", "Deal Cycle (days)", "Resolution (hrs)"]}
        colors={["blue", "emerald", "amber"]}
        valueFormatter={(n) => String(Math.round(n * 10) / 10)}
        showLegend
        showGridLines
        curveType="monotone"
      />
    </Card>
  );
}
