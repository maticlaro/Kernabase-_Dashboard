import { useState } from "react";
import {
  Card,
  Title,
  Table,
  TableHead,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Badge,
} from "@tremor/react";
import type { DailyTableRow } from "../lib/types";

interface DataTableProps {
  rows: DailyTableRow[];
}

const COLUMNS: { key: keyof DailyTableRow; label: string; unit?: string }[] = [
  { key: "date", label: "Date" },
  { key: "traffic", label: "Traffic" },
  { key: "leads_created", label: "Leads Created" },
  { key: "leads_qualified", label: "Leads Qualified" },
  { key: "deals_created", label: "Deals Created" },
  { key: "deals_won", label: "Deals Won" },
  { key: "deals_lost", label: "Deals Lost" },
  { key: "avg_response_time_min", label: "Response Time", unit: "min" },
  { key: "avg_deal_cycle_days", label: "Deal Cycle", unit: "days" },
  { key: "stale_deals", label: "Stale Deals" },
  { key: "support_tickets_opened", label: "Tickets" },
  { key: "support_avg_resolution_hours", label: "Resolution", unit: "hrs" },
];

const ROWS_PER_PAGE = 15;

export function DataTable({ rows }: DataTableProps) {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(rows.length / ROWS_PER_PAGE);
  const paged = rows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <Title>Daily Metrics Table</Title>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm text-gray-500">
            Page {page + 1} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableHeaderCell key={col.key} className="whitespace-nowrap">
                  {col.label}
                </TableHeaderCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.map((row) => (
              <TableRow key={row.date}>
                {COLUMNS.map((col) => {
                  const val = row[col.key];
                  const formatted =
                    col.key === "date"
                      ? row.date
                      : typeof val === "number"
                      ? col.unit
                        ? `${val.toFixed(1)} ${col.unit}`
                        : new Intl.NumberFormat("en-US").format(val)
                      : "-";

                  if (col.key === "deals_won" && typeof val === "number") {
                    return (
                      <TableCell key={col.key}>
                        <Badge color="emerald">{formatted}</Badge>
                      </TableCell>
                    );
                  }
                  if (col.key === "deals_lost" && typeof val === "number") {
                    return (
                      <TableCell key={col.key}>
                        <Badge color="red">{formatted}</Badge>
                      </TableCell>
                    );
                  }
                  return <TableCell key={col.key}>{formatted}</TableCell>;
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
