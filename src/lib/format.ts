const number = new Intl.NumberFormat("en-US");
const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
function currency(maximumFractionDigits: number, roundingMode: "floor" | "halfExpand" = "halfExpand") {
  const options = { style: "currency", currency: "USD", maximumFractionDigits, roundingMode } as const;
  return new Intl.NumberFormat("en-US", options);
}
const money = currency(2);
const smallMoney = currency(4);
const minimum = currency(2, "floor");
const smallMinimum = currency(4, "floor");

function formatMoney(value: number) {
  if (value > 0 && value < 0.0001) return "<$0.0001";
  return (value > 0 && value < 0.01 ? smallMoney : money).format(value || 0);
}

function formatCost({ cost, unpriced }: { cost: number; unpriced?: number }) {
  if (!unpriced) return formatMoney(cost);
  if (!cost) return "Unpriced";
  if (cost < 0.0001) return ">$0.00";
  return `≥${(cost < 0.01 ? smallMinimum : minimum).format(cost)}`;
}

export const fmt = {
  plan: (value: string) =>
    value
      .replace(/[_-]+/g, " ")
      .replace(/\b(?:api|ai)\b/gi, (word) => word.toUpperCase())
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
  cost: formatCost,
  int: (value: number) => number.format(Math.round(value || 0)),
  compact: (value: number) => short.format(value || 0),
  usd: formatMoney,
  pct: (value: number) => percent.format(value || 0),
  dayKey(value: Date | string | number) {
    const date = new Date(value);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  },
  dayLabel: (key: string) =>
    new Date(key + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  monthShort: (date: Date) => date.toLocaleDateString("en-US", { month: "short" }),
  modelShort: (model: string) =>
    model === "cursor-auto" || model === "default"
      ? "Auto"
      : (model || "unknown")
          .replace(/^anthropic\//, "")
          .replace(/^claude-/, "")
          .replace(/-\d{8}$/, "")
          .replace(/-(?:high-thinking|thinking|build)$/, "")
};
