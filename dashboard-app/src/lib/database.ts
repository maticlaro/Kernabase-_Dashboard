import type { MetricsData, DailyTableRow } from "./types";

let cachedData: MetricsData | null = null;

export async function loadMetrics(): Promise<MetricsData> {
  if (cachedData) return cachedData;
  const res = await fetch("/metrics.json");
  if (!res.ok) throw new Error("Failed to load metrics.json");
  cachedData = await res.json();
  return cachedData!;
}

export function getMetricsForDateRange(
  data: MetricsData,
  datasetKey: string,
  startDate: string,
  endDate: string
): DailyTableRow[] {
  const dataset = data[datasetKey];
  if (!dataset) return [];

  return dataset.days
    .filter((d) => d.date >= startDate && d.date <= endDate)
    .map((d): DailyTableRow => ({
      date: d.date,
      traffic: d.metrics.traffic ?? 0,
      leads_created: d.metrics.leads_created ?? 0,
      leads_qualified: d.metrics.leads_qualified ?? 0,
      deals_created: d.metrics.deals_created ?? 0,
      deals_won: d.metrics.deals_won ?? 0,
      deals_lost: d.metrics.deals_lost ?? 0,
      avg_response_time_min: d.metrics.avg_response_time_min ?? 0,
      avg_deal_cycle_days: d.metrics.avg_deal_cycle_days ?? 0,
      stale_deals: d.metrics.stale_deals ?? 0,
      support_tickets_opened: d.metrics.support_tickets_opened ?? 0,
      support_avg_resolution_hours: d.metrics.support_avg_resolution_hours ?? 0,
    }));
}

export function getAggregatedMetrics(
  rows: DailyTableRow[]
): Record<string, number> {
  if (rows.length === 0) return {};

  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};

  for (const row of rows) {
    for (const [key, val] of Object.entries(row)) {
      if (key === "date") continue;
      if (typeof val === "number") {
        sums[key] = (sums[key] || 0) + val;
        counts[key] = (counts[key] || 0) + 1;
      }
    }
  }

  const avgs: Record<string, number> = {};
  for (const key of Object.keys(sums)) {
    if (
      key === "avg_response_time_min" ||
      key === "avg_deal_cycle_days" ||
      key === "support_avg_resolution_hours"
    ) {
      avgs[key] = Math.round((sums[key] / counts[key]) * 100) / 100;
    } else {
      avgs[key] = sums[key];
    }
  }
  return avgs;
}

export function computeDelta(
  current: number,
  previous: number
): { value: number; percentage: number } {
  if (previous === 0) return { value: current, percentage: current > 0 ? 100 : 0 };
  const value = current - previous;
  const percentage = Math.round((value / previous) * 10000) / 100;
  return { value, percentage };
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

export function formatDecimal(n: number, decimals = 1): string {
  return n.toFixed(decimals);
}
