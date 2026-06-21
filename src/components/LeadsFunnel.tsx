import { Card, Title, BarChart } from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface LeadsFunnelProps {
  rows: DailyTableRow[];
}

export function LeadsFunnel({ rows }: LeadsFunnelProps) {
  const totalCreated = rows.reduce((s, r) => s + r.leads_created, 0);
  const totalQualified = rows.reduce((s, r) => s + r.leads_qualified, 0);

  const data = [
    { stage: "Leads Created", count: totalCreated },
    { stage: "Leads Qualified", count: totalQualified },
  ];

  return (
    <Card>
      <Title>Leads Funnel</Title>
      <BarChart
        className="mt-4 h-72"
        data={data}
        index="stage"
        categories={["count"]}
        colors={["violet"]}
        layout="horizontal"
        showGridLines
        valueFormatter={(n) => new Intl.NumberFormat("en-US").format(n)}
      />
    </Card>
  );
}
