import { Card, Metric, Text, BadgeDelta, Flex } from "@tremor/react";
import { computeDelta, formatNumber, formatDecimal } from "../lib/database";

interface KpiCardProps {
  title: string;
  value: number;
  previousValue: number;
  unit: string;
  direction: "higher_is_better" | "lower_is_better";
}

function getDeltaType(
  pct: number,
  direction: "higher_is_better" | "lower_is_better"
): "increase" | "decrease" | "moderateIncrease" | "moderateDecrease" | "unchanged" {
  if (Math.abs(pct) < 1) return "unchanged";
  const isPositive = pct > 0;
  const isStrong = Math.abs(pct) >= 10;
  if (direction === "higher_is_better") {
    if (isPositive) return isStrong ? "increase" : "moderateIncrease";
    return isStrong ? "decrease" : "moderateDecrease";
  } else {
    if (isPositive) return isStrong ? "decrease" : "moderateDecrease";
    return isStrong ? "increase" : "moderateIncrease";
  }
}

export function KpiCard({ title, value, previousValue, unit, direction }: KpiCardProps) {
  const delta = computeDelta(value, previousValue);
  const deltaType = getDeltaType(delta.percentage, direction);
  const isDecimal = unit === "min" || unit === "hours" || unit === "days";
  const formatted = isDecimal ? formatDecimal(value) : formatNumber(value);

  return (
    <Card>
      <Text>{title}</Text>
      <Flex justifyContent="start" alignItems="baseline" className="gap-2">
        <Metric>{formatted}</Metric>
        <Text className="text-xs">{unit}</Text>
      </Flex>
      <Flex justifyContent="start" alignItems="baseline" className="gap-1 mt-1">
        <BadgeDelta deltaType={deltaType} size="xs">
          {delta.percentage > 0 ? "+" : ""}
          {delta.percentage.toFixed(1)}%
        </BadgeDelta>
        <Text className="text-xs">vs prev. period</Text>
      </Flex>
    </Card>
  );
}
