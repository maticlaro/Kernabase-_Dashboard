import { useMemo, useState, useEffect, Component, type ReactNode } from "react";
import { Card, Metric, Text, BadgeDelta, Title, AreaChart, BarChart, LineChart, Flex } from "@tremor/react";
import type { MetricsData, DailyTableRow } from "./lib/types";

// ─── Error Boundary ───────────────────────────────────────────────
class ErrorBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) { return { error: String(e) }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, background: "#fff3f3", color: "#c00", fontFamily: "monospace" }}>
          <h2>Runtime Error</h2>
          <pre style={{ whiteSpace: "pre-wrap" }}>{this.state.error}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Data Layer ───────────────────────────────────────────────────
let cachedData: MetricsData | null = null;

async function loadMetrics(): Promise<MetricsData> {
  if (cachedData) return cachedData;
  const res = await fetch("/metrics.json");
  if (!res.ok) throw new Error("Failed to load metrics.json");
  cachedData = await res.json();
  return cachedData!;
}

function getDefaultDateRange(allDays: { date: string }[]): { from: string; to: string } {
  if (allDays.length === 0) return { from: "", to: "" };
  const sorted = [...allDays].sort((a, b) => a.date.localeCompare(b.date));
  const end = sorted[sorted.length - 1].date;
  const start90 = new Date(end);
  start90.setDate(start90.getDate() - 89);
  const from = start90.toISOString().split("T")[0];
  return { from: sorted[0].date > from ? sorted[0].date : from, to: end };
}

function filterRows(data: MetricsData, key: string, from: string, to: string): DailyTableRow[] {
  const ds = data[key];
  if (!ds) return [];
  return ds.days
    .filter((d) => d.date >= from && d.date <= to)
    .map((d) => ({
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

function aggregate(rows: DailyTableRow[]): Record<string, number> {
  if (!rows.length) return {};
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const row of rows) {
    for (const [k, v] of Object.entries(row)) {
      if (k === "date" || typeof v !== "number") continue;
      sums[k] = (sums[k] || 0) + v;
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  const out: Record<string, number> = {};
  const avgKeys = ["avg_response_time_min", "avg_deal_cycle_days", "support_avg_resolution_hours"];
  for (const k of Object.keys(sums)) {
    out[k] = avgKeys.includes(k) ? Math.round((sums[k] / counts[k]) * 100) / 100 : sums[k];
  }
  return out;
}

function fmtNum(n: number) { return new Intl.NumberFormat("en-US").format(Math.round(n)); }
function fmtDec(n: number) { return n.toFixed(1); }
function getDeltaType(pct: number, dir: string) {
  if (Math.abs(pct) < 1) return "unchanged" as const;
  const pos = pct > 0, strong = Math.abs(pct) >= 10;
  if (dir === "higher_is_better") return pos ? (strong ? "increase" : "moderateIncrease" as const) : (strong ? "decrease" : "moderateDecrease" as const);
  return pos ? (strong ? "decrease" : "moderateDecrease" as const) : (strong ? "increase" : "moderateIncrease" as const);
}

// ─── App ──────────────────────────────────────────────────────────
function Dashboard() {
  const [data, setData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [datasetKey, setDatasetKey] = useState("A");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [rangeInit, setRangeInit] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    loadMetrics().then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (data && !rangeInit) {
      const ds = data[datasetKey];
      if (ds) {
        const r = getDefaultDateRange(ds.days);
        setDateRange(r);
        setRangeInit(true);
      }
    }
  }, [data, datasetKey, rangeInit]);

  const datasets = useMemo(() => data ? Object.keys(data) : [], [data]);
  const rows = useMemo(() => data ? filterRows(data, datasetKey, dateRange.from, dateRange.to) : [], [data, datasetKey, dateRange.from, dateRange.to]);
  const agg = useMemo(() => aggregate(rows), [rows]);
  const meta = data?.[datasetKey]?.metadata;
  const metrics = meta?.metrics || [];

  const prevRows = useMemo(() => {
    if (!data || !dateRange.from || !dateRange.to) return [];
    const days = Math.round((new Date(dateRange.to).getTime() - new Date(dateRange.from).getTime()) / 86400000);
    const pe = new Date(dateRange.from); pe.setDate(pe.getDate() - 1);
    const ps = new Date(pe); ps.setDate(ps.getDate() - days + 1);
    const ds = data[datasetKey];
    if (!ds) return [];
    return ds.days.filter((d) => d.date >= ps.toISOString().split("T")[0] && d.date <= pe.toISOString().split("T")[0]).map((d) => ({ date: d.date, ...d.metrics }));
  }, [data, datasetKey, dateRange]);

  const prevAgg = useMemo(() => {
    if (!prevRows.length) return agg;
    const sums: Record<string, number> = {};
    const counts: Record<string, number> = {};
    for (const row of prevRows) {
      for (const [k, v] of Object.entries(row)) {
        if (k === "date" || typeof v !== "number") continue;
        sums[k] = (sums[k] || 0) + v;
        counts[k] = (counts[k] || 0) + 1;
      }
    }
    const out: Record<string, number> = {};
    const avgKeys = ["avg_response_time_min", "avg_deal_cycle_days", "support_avg_resolution_hours"];
    for (const k of Object.keys(sums)) {
      out[k] = avgKeys.includes(k) ? Math.round((sums[k] / counts[k]) * 100) / 100 : sums[k];
    }
    return out;
  }, [prevRows, agg]);

  const handleDatasetChange = (key: string) => {
    setDatasetKey(key);
    if (data) { const ds = data[key]; if (ds) setDateRange(getDefaultDateRange(ds.days)); }
  };

  const kpis = [
    { key: "traffic", title: "Traffic", unit: "visits" },
    { key: "leads_created", title: "Leads Created", unit: "leads" },
    { key: "leads_qualified", title: "Leads Qualified", unit: "leads" },
    { key: "deals_won", title: "Deals Won", unit: "deals" },
    { key: "deals_lost", title: "Deals Lost", unit: "deals" },
    { key: "avg_response_time_min", title: "Avg Response Time", unit: "min" },
    { key: "avg_deal_cycle_days", title: "Avg Deal Cycle", unit: "days" },
    { key: "support_tickets_opened", title: "Support Tickets", unit: "tickets" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto" />
          <p className="text-gray-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-lg bg-red-50 p-6 text-center">
          <p className="text-red-700 font-medium">Error loading data</p>
          <p className="text-red-500 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  const chartTraffic = rows.map((r) => ({ date: r.date, Traffic: r.traffic, Leads: r.leads_created }));
  const chartDeals = rows.map((r) => ({ date: r.date, "Deals Won": r.deals_won, "Deals Lost": r.deals_lost, "Deals Created": r.deals_created }));
  const chartPerf = rows.map((r) => ({ date: r.date, "Response (min)": r.avg_response_time_min, "Cycle (days)": r.avg_deal_cycle_days, "Resolution (hrs)": r.support_avg_resolution_hours }));
  const chartSupport = rows.map((r) => ({ date: r.date, "Tickets": r.support_tickets_opened, "Resolution (hrs)": r.support_avg_resolution_hours }));
  const chartStale = rows.map((r) => ({ date: r.date, "Stale Deals": r.stale_deals }));
  const leadsFunnel = [{ stage: "Leads Created", count: rows.reduce((s, r) => s + r.leads_created, 0) }, { stage: "Leads Qualified", count: rows.reduce((s, r) => s + r.leads_qualified, 0) }];

  const PAGE_SIZE = 15;
  const totalPages = Math.ceil(rows.length / PAGE_SIZE);
  const paged = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kernabase Dashboard</h1>
            <p className="text-sm text-gray-500">{meta?.start_date} to {meta?.end_date} | {meta?.days} days</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Dataset:</span>
              <select value={datasetKey} onChange={(e) => handleDatasetChange(e.target.value)} className="rounded-md border-gray-300 text-sm">
                {datasets.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Range:</span>
              <select onChange={(e) => {
                if (e.target.value === "all") { setDateRange({ from: meta?.start_date || "", to: meta?.end_date || "" }); }
                else {
                  const days = parseInt(e.target.value);
                  const end = meta?.end_date || "";
                  const f = new Date(end); f.setDate(f.getDate() - days + 1);
                  const fs = f.toISOString().split("T")[0];
                  setDateRange({ from: fs < (meta?.start_date || "") ? meta?.start_date || "" : fs, to: end });
                }
              }} className="rounded-md border-gray-300 text-sm" defaultValue="90">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="180">Last 180 days</option>
                <option value="365">Last 365 days</option>
                <option value="all">All data</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const m = metrics.find((x) => x.key === kpi.key);
            const val = agg[kpi.key] || 0;
            const prev = prevAgg[kpi.key] || 0;
            const pct = prev === 0 ? (val > 0 ? 100 : 0) : Math.round(((val - prev) / prev) * 10000) / 100;
            const dt = getDeltaType(pct, m?.direction || "higher_is_better");
            const isDecimal = kpi.unit === "min" || kpi.unit === "hours" || kpi.unit === "days";
            return (
              <Card key={kpi.key}>
                <Text>{kpi.title}</Text>
                <Flex justifyContent="start" alignItems="baseline" className="gap-2">
                  <Metric>{isDecimal ? fmtDec(val) : fmtNum(val)}</Metric>
                  <Text className="text-xs">{kpi.unit}</Text>
                </Flex>
                <Flex justifyContent="start" alignItems="baseline" className="gap-1 mt-1">
                  <BadgeDelta deltaType={dt} size="xs">
                    {pct > 0 ? "+" : ""}{pct.toFixed(1)}%
                  </BadgeDelta>
                  <Text className="text-xs">vs prev. period</Text>
                </Flex>
              </Card>
            );
          })}
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <Title>Traffic & Leads Over Time</Title>
            <AreaChart className="mt-4 h-72" data={chartTraffic} index="date" categories={["Traffic", "Leads"]} colors={["blue", "emerald"]} showLegend showGridLines />
          </Card>
          <Card>
            <Title>Deals Overview</Title>
            <BarChart className="mt-4 h-72" data={chartDeals} index="date" categories={["Deals Created", "Deals Won", "Deals Lost"]} colors={["blue", "emerald", "red"]} showLegend showGridLines stack />
          </Card>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <Title>Performance Trends</Title>
            <LineChart className="mt-4 h-72" data={chartPerf} index="date" categories={["Response (min)", "Cycle (days)", "Resolution (hrs)"]} colors={["blue", "emerald", "amber"]} showLegend showGridLines curveType="monotone" />
          </Card>
          <Card>
            <Title>Leads Funnel</Title>
            <BarChart className="mt-4 h-72" data={leadsFunnel} index="stage" categories={["count"]} colors={["violet"]} layout="horizontal" showGridLines />
          </Card>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <Title>Support Metrics</Title>
            <BarChart className="mt-4 h-72" data={chartSupport} index="date" categories={["Tickets", "Resolution (hrs)"]} colors={["amber", "cyan"]} showLegend showGridLines />
          </Card>
          <Card>
            <Title>Stale Deals Trend</Title>
            <BarChart className="mt-4 h-72" data={chartStale} index="date" categories={["Stale Deals"]} colors={["orange"]} showGridLines />
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <Title>Daily Metrics Table</Title>
            <div className="flex items-center gap-2">
              <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50">Prev</button>
              <span className="text-sm text-gray-500">Page {page + 1} of {totalPages}</span>
              <button disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)} className="rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50">Next</button>
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-3 py-2 font-medium text-gray-500">Date</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Traffic</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Leads</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Qualified</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Created</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Won</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Lost</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Response</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Cycle</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Stale</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Tickets</th>
                  <th className="px-3 py-2 font-medium text-gray-500 text-right">Resolution</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((row) => (
                  <tr key={row.date} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2 whitespace-nowrap">{row.date}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.traffic)}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.leads_created)}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.leads_qualified)}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.deals_created)}</td>
                    <td className="px-3 py-2 text-right"><span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">{row.deals_won}</span></td>
                    <td className="px-3 py-2 text-right"><span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">{row.deals_lost}</span></td>
                    <td className="px-3 py-2 text-right">{fmtDec(row.avg_response_time_min)} min</td>
                    <td className="px-3 py-2 text-right">{fmtDec(row.avg_deal_cycle_days)} days</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.stale_deals)}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(row.support_tickets_opened)}</td>
                    <td className="px-3 py-2 text-right">{fmtDec(row.support_avg_resolution_hours)} hrs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
