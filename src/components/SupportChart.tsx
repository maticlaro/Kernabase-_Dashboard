import { Card, Title, BarChart } from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface SupportChartProps {
  rows: DailyTableRow[];
}

export function SupportChart({ rows }: SupportChartProps) {
  const chartData = rows.map((r) => ({
    date: r.date,
    "Tickets Opened": r.support_tickets_opened,
    "Avg Resolution (hrs)": r.support_avg_resolution_hours,
  }));

  return (
    <Card>
      <Title>Support Metrics</Title>
      <BarChart
        className="mt-4 h-72"
        data={chartData}
        index="date"
        categories={["Tickets Opened", "Avg Resolution (hrs)"]}
        colors={["amber", "cyan"]}
        valueFormatter={(n) => String(Math.round(n * 10) / 10)}
        showLegend
        showGridLines
      />
    </Card>
  );
}
