import { Card, Title, BarChart } from "@tremor/react";
import type { MetricMeta } from "../lib/types";
import type { DailyTableRow } from "../lib/types";

interface StaleDealsProps {
  rows: DailyTableRow[];
  metadata?: MetricMeta;
}

export function StaleDealsChart({ rows }: StaleDealsProps) {
  const chartData = rows.map((r) => ({
    date: r.date,
    "Stale Deals": r.stale_deals,
  }));

  return (
    <Card>
      <Title>Stale Deals Trend</Title>
      <BarChart
        className="mt-4 h-72"
        data={chartData}
        index="date"
        categories={["Stale Deals"]}
        colors={["orange"]}
        showGridLines
        valueFormatter={(n) => String(n)}
      />
    </Card>
  );
}
