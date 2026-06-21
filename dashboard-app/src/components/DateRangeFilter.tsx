import { useState } from "react";
import { Select, SelectItem } from "@tremor/react";

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onChange: (range: { from: string; to: string }) => void;
}

const PRESETS = [
  { label: "Last 7 days", value: "7" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 90 days", value: "90" },
  { label: "Last 180 days", value: "180" },
  { label: "Last 365 days", value: "365" },
  { label: "All data", value: "all" },
];

export function DateRangeFilter({ startDate, endDate, onChange }: DateRangeFilterProps) {
  const [preset, setPreset] = useState("90");

  const handlePresetChange = (value: string) => {
    setPreset(value);
    if (value === "all") {
      onChange({ from: startDate, to: endDate });
    } else {
      const days = parseInt(value);
      const end = endDate;
      const from = new Date(end);
      from.setDate(from.getDate() - days + 1);
      const fromStr = from.toISOString().split("T")[0];
      if (fromStr < startDate) {
        onChange({ from: startDate, to: endDate });
      } else {
        onChange({ from: fromStr, to: endDate });
      }
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-gray-600">Date range:</span>
      <Select value={preset} onValueChange={handlePresetChange} className="w-44">
        {PRESETS.map((p) => (
          <SelectItem key={p.value} value={p.value}>
            {p.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
