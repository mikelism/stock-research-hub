import { stocks, type Stock } from "./data.ts";

export const ranges = ["1M", "3M", "6M", "YTD", "1Y"] as const;
export type Range = (typeof ranges)[number];
export function isRange(value: string | null): value is Range {
  return ranges.some((range) => range === value);
}
export function findStock(id: string) {
  return stocks.find((stock) => stock.id === id);
}
export function baseline(price: string) {
  const [low, high = low] = price.split("–").map(Number);
  return (low + high) / 2;
}
export function delta(price: number, start: number) {
  const amount = price - start;
  return { amount: Number(amount.toFixed(6)), percent: (amount / start) * 100 };
}
export type Bar = {
  timestamp: number;
  close: number;
  open: number | null;
  low: number | null;
  high: number | null;
  volume: number | null;
};
export type History = {
  ticker: string;
  range: Range;
  provider: "Yahoo Finance" | "baseline";
  timestamp: number | null;
  currency: string;
  bars: Bar[];
  startPrice: number | null;
  endPrice: number | null;
  returnPercent: number | null;
  baseline: number;
  baselineText: string;
};
export type Quote = {
  ticker: string;
  provider: History["provider"] | "Finnhub";
  timestamp: number | null;
  currency: string;
  exchange: string | null;
  marketState: "REGULAR" | "PRE" | "POST" | "CLOSED" | "UNKNOWN";
  price: number;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  baseline: number;
  baselineText: string;
  delta: ReturnType<typeof delta> | null;
  sparkline: number[];
};
export function fallback(stock: Stock): Quote {
  const price = baseline(stock.price);
  return {
    ticker: stock.id,
    provider: "baseline",
    timestamp: null,
    currency: "USD",
    exchange: null,
    marketState: "UNKNOWN",
    price,
    previousClose: null,
    change: null,
    changePercent: null,
    baseline: price,
    baselineText: stock.price,
    delta: null,
    sparkline: [],
  };
}
