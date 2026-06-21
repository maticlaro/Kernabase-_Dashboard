import { Card, Title, BarChart } from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface DealsChartProps {
  rows: DailyTableRow[];
}

export function DealsChart({ rows }: DealsChartProps) {
  const chartData = rows.map((r) => ({
    date: r.date,
    "Deals Won": r.deals_won,
    "Deals Lost": r.deals_lost,
    "Deals Created": r.deals_created,
  }));

  return (
    <Card>
      <Title>Deals Overview</Title>
      <BarChart
        className="mt-4 h-72"
        data={chartData}
        index="date"
        categories={["Deals Created", "Deals Won", "Deals Lost"]}
        colors={["blue", "emerald", "red"]}
        valueFormatter={(n) => String(n)}
        showLegend
        showGridLines
        stack
      />
    </Card>
  );
}
