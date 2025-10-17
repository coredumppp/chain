import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function getMoneynessClass(moneyness: number): string {
  if (moneyness > 1.05) return "text-red-400";
  if (moneyness < 0.95) return "text-green-400";
  return "text-yellow-400";
}

export function getChangeClass(change: number): string {
  return change >= 0 ? "text-green-400" : "text-red-400";
}

export function getRiskLevel(ratio: number): {
  level: string;
  color: string;
  bg: string;
} {
  if (ratio > 1.5)
    return { level: "High", color: "text-red-400", bg: "bg-red-500/10" };
  if (ratio > 1.0)
    return {
      level: "Medium",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    };
  return { level: "Low", color: "text-green-400", bg: "bg-green-500/10" };
}
