import { useState, useEffect, useMemo } from "react";
import {
  loadMetrics,
  getMetricsForDateRange,
  getAggregatedMetrics,
} from "../lib/database";
import type { MetricsData, DailyTableRow } from "../lib/types";

export function useMetrics(datasetKey: string, dateRange: { from: string; to: string }) {
  const [data, setData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMetrics()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const rows: DailyTableRow[] = useMemo(() => {
    if (!data) return [];
    return getMetricsForDateRange(data, datasetKey, dateRange.from, dateRange.to);
  }, [data, datasetKey, dateRange.from, dateRange.to]);

  const aggregated = useMemo(() => getAggregatedMetrics(rows), [rows]);

  const metadata = data?.[datasetKey]?.metadata;

  return { data, rows, aggregated, metadata, loading, error };
}
