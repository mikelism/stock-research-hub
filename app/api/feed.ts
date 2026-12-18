import { stocks, type Stock } from "../data.ts";
import {
  baseline,
  delta,
  fallback,
  type Bar,
  type History,
  type Quote,
  type Range,
} from "../market.ts";

export function cacheHeaders(degraded: boolean) {
  return {
    "Cache-Control": degraded
      ? "no-store"
      : "public, s-maxage=120, stale-while-revalidate=300",
  };
}
const intervals = {
  "1M": "1mo",
  "3M": "3mo",
  "6M": "6mo",
  YTD: "ytd",
  "1Y": "1y",
};
type Session = { start: number; end: number };
type YahooResult = {
  meta: {
    symbol: string;
    currency: string;
    exchangeName: string;
    regularMarketTime: number;
    regularMarketPrice: number;
    currentTradingPeriod?: { regular: Session; pre?: Session; post?: Session };
  };
  timestamp: number[];
  indicators: {
    quote: Partial<
      Record<"open" | "high" | "low" | "close" | "volume", (number | null)[]>
    >[];
  };
};

function positive(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
function validTime(value: unknown): value is number {
  return positive(value) && value <= Date.now() / 1000 + 300;
}
function marketState(
  period?: YahooResult["meta"]["currentTradingPeriod"],
): Quote["marketState"] {
  if (!period?.regular) return "UNKNOWN";
  const now = Date.now() / 1000;
  const active = (s?: Session) => s && now >= s.start && now < s.end;
  return active(period.regular)
    ? "REGULAR"
    : active(period.pre)
      ? "PRE"
      : active(period.post)
        ? "POST"
        : "CLOSED";
}

export function normalizeHistory(
  stock: Stock,
  range: Range,
  data: YahooResult,
): History {
  const { meta, timestamp, indicators } = data;
  if (meta.symbol !== stock.id || meta.currency !== "USD")
    throw Error("Unexpected instrument");
  const values = indicators.quote[0];
  const bars: Bar[] = [];
  timestamp.forEach((time, i) => {
    const close = values.close?.[i];
    if (!validTime(time) || !positive(close)) return;
    if (time <= (bars.at(-1)?.timestamp ?? 0))
      throw Error("Invalid chronology");
    const price = (k: "open" | "high" | "low") => {
      const value = values[k]?.[i];
      return positive(value) ? value : null;
    };
    const volume = values.volume?.[i];
    bars.push({
      timestamp: time,
      close,
      open: price("open"),
      high: price("high"),
      low: price("low"),
      volume:
        typeof volume === "number" && Number.isFinite(volume) && volume >= 0
          ? volume
          : null,
    });
  });
  if (!bars.length) throw Error("Empty series");
  const startPrice = bars[0].close,
    last = bars.at(-1)!;
  return {
    ticker: stock.id,
    range,
    provider: "Yahoo Finance",
    timestamp: last.timestamp,
    currency: meta.currency,
    bars,
    startPrice,
    endPrice: last.close,
    returnPercent: delta(last.close, startPrice).percent,
    baseline: baseline(stock.price),
    baselineText: stock.price,
  };
}

type Finnhub = { c: number; pc: number; t: number };
export function normalizeQuote(
  stock: Stock,
  yahoo?: YahooResult,
  finn?: Finnhub,
): Quote {
  const meta = yahoo?.meta;
  const bars = yahoo ? normalizeHistory(stock, "1M", yahoo).bars : [];
  const price = finn?.c ?? meta?.regularMarketPrice;
  const timestamp = finn?.t ?? meta?.regularMarketTime;
  if (!positive(price) || !validTime(timestamp))
    throw Error("Missing price or timestamp");
  // US daily bars and regular session trades fall on the same UTC date.
  // chartPreviousClose precedes the whole month, not the latest session.
  const day = (t: number) => Math.floor(t / 86400);
  const previousClose =
    finn?.pc ?? bars.findLast((b) => day(b.timestamp) < day(timestamp))?.close;
  if (!positive(previousClose)) throw Error("Missing prior close");
  const change = delta(price, previousClose);
  const base = fallback(stock);
  return {
    ...base,
    price,
    timestamp,
    previousClose,
    provider: finn ? "Finnhub" : "Yahoo Finance",
    exchange: typeof meta?.exchangeName === "string" ? meta.exchangeName : null,
    marketState: marketState(meta?.currentTradingPeriod),
    change: change.amount,
    changePercent: change.percent,
    delta: delta(price, base.baseline),
    sparkline: bars.map((b) => b.close),
  };
}

// Share the request budget across concurrent quote and history cache misses.
let active = 0;
const queue: Array<() => void> = [];
async function request(url: string, key?: string) {
  if (active >= 5) await new Promise<void>((resume) => queue.push(resume));
  else active++;
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
        Accept: "application/json",
        ...(key ? { "X-Finnhub-Token": key } : {}),
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) throw Error("Provider unavailable");
    return await response.json();
  } finally {
    const resume = queue.shift();
    if (resume) resume();
    else active--;
  }
}
async function yahoo<T>(
  stock: Stock,
  range: Range,
  parse: (data: YahooResult) => T,
) {
  for (const host of ["query1", "query2"]) {
    try {
      const data = await request(
        "https://" +
          host +
          ".finance.yahoo.com/v8/finance/chart/" +
          stock.id +
          "?interval=1d&range=" +
          intervals[range],
      );
      return parse(data.chart.result[0]);
    } catch {
      // Retry on transport and payload failures alike.
    }
  }
  return null;
}
async function quote(stock: Stock): Promise<Quote> {
  const key = process.env.FINNHUB_API_KEY?.trim();
  const [chart, finn] = await Promise.all([
    yahoo(stock, "1M", (data) => normalizeQuote(stock, data)),
    key
      ? request("https://finnhub.io/api/v1/quote?symbol=" + stock.id, key)
          .then((data) => normalizeQuote(stock, undefined, data))
          .catch(() => null)
      : null,
  ]);
  if (!finn) return chart ?? fallback(stock);
  if (!chart) return finn;
  return {
    ...finn,
    exchange: chart.exchange,
    marketState: chart.marketState,
    sparkline: chart.sparkline,
  };
}

// Only the fixed universe and five allowed ranges can create entries.
function createCache<T>(degraded: (result: T) => boolean) {
  const cache = new Map<string, { expires: number; value: Promise<T> }>();
  return (key: string, load: () => Promise<T>) => {
    const entry = cache.get(key);
    if (entry && Date.now() < entry.expires) return entry.value;
    const fresh = { expires: Infinity, value: load() };
    cache.set(key, fresh);
    fresh.value.then(
      (result) => {
        fresh.expires = Date.now() + (degraded(result) ? 10000 : 120000);
      },
      () => cache.delete(key),
    );
    return fresh.value;
  };
}

const quotes = createCache<Quote[]>((list) => list.some((q) => !q.timestamp));
const histories = createCache<History>((history) => !history.timestamp);
export const getQuotes = () =>
  quotes("all", () => Promise.all(stocks.map(quote)));
export const getHistory = (stock: Stock, range: Range) =>
  histories(
    stock.id + ":" + range,
    async () =>
      (await yahoo(stock, range, (data) =>
        normalizeHistory(stock, range, data),
      )) ?? {
        ticker: stock.id,
        range,
        provider: "baseline",
        timestamp: null,
        currency: "USD",
        bars: [],
        startPrice: null,
        endPrice: null,
        returnPercent: null,
        baseline: baseline(stock.price),
        baselineText: stock.price,
      },
  );
