import { Select, SelectItem } from "@tremor/react";

interface DatasetSelectorProps {
  datasets: string[];
  selected: string;
  onChange: (key: string) => void;
}

export function DatasetSelector({ datasets, selected, onChange }: DatasetSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-gray-600">Dataset:</span>
      <Select value={selected} onValueChange={onChange} className="w-32">
        {datasets.map((d) => (
          <SelectItem key={d} value={d}>
            {d}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
