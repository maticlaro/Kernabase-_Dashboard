import { Card, Title, AreaChart } from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface TrafficChartProps {
  rows: DailyTableRow[];
}

export function TrafficChart({ rows }: TrafficChartProps) {
  const chartData = rows.map((r) => ({
    date: r.date,
    Traffic: r.traffic,
    Leads: r.leads_created,
  }));

  return (
    <Card>
      <Title>Traffic & Leads Over Time</Title>
      <AreaChart
        className="mt-4 h-72"
        data={chartData}
        index="date"
        categories={["Traffic", "Leads"]}
        colors={["blue", "emerald"]}
        valueFormatter={(n) => formatNumber(n)}
        showLegend
        showGridLines
      />
    </Card>
  );
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}
