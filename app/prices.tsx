import { useCallback, useEffect, useId, useRef, useState } from "react";
import { RefreshCw, ChartNoAxesCombined } from "lucide-react";
import { stocks } from "./data";
import {
  fallback,
  ranges,
  type Range,
  type History,
  type Quote,
} from "./market";
import { copy, type Lang } from "./copy";

const defaults = stocks.map(fallback);
export function usePrices() {
  const [prices, setPrices] = useState(defaults);
  const [busy, setBusy] = useState(true);
  const current = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (current.current) return;
    const controller = (current.current = new AbortController());
    setBusy(true);
    try {
      const result = await fetch("/api/quotes", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!result.ok) throw Error();
      const { quotes } = (await result.json()) as { quotes: Quote[] };
      setPrices(
        defaults.map(
          (base) => quotes.find((q) => q.ticker === base.ticker) ?? base,
        ),
      );
    } catch {
      if (!controller.signal.aborted) setPrices(defaults);
    } finally {
      if (!controller.signal.aborted) {
        setBusy(false);
        current.current = null;
      }
    }
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 120000);
    return () => {
      clearInterval(timer);
      current.current?.abort();
      current.current = null;
    };
  }, [refresh]);
  return { prices, busy, refresh };
}

export const locale = (lang: Lang) => (lang === "nb" ? "nb-NO" : "en-US");
export function number(n: number, lang: Lang, signed = false) {
  return n.toLocaleString(locale(lang), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: signed ? "exceptZero" : "auto",
  });
}
function date(time: number, lang: Lang, includeTime = false, short = false) {
  return new Date(time * 1000).toLocaleString(locale(lang), {
    timeZone: "Europe/Oslo",
    day: "numeric",
    month: "short",
    year: short ? undefined : "numeric",
    ...(includeTime
      ? { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }
      : {}),
  });
}
const tone = (n: number) => (n > 0 ? "gain" : n < 0 ? "loss" : "flat");
export function Change({
  value,
  lang,
  amount,
}: {
  value?: number | null;
  lang: Lang;
  amount?: number;
}) {
  if (value == null) return <span className="flat">—</span>;
  return (
    <span className={"change " + tone(value)}>
      {number(value, lang, true)}%
      {amount != null && <small>{number(amount, lang, true)} USD</small>}
    </span>
  );
}
export function FeedStatus({
  prices,
  busy,
  refresh,
  lang,
}: {
  prices: Quote[];
  busy: boolean;
  refresh: () => void;
  lang: Lang;
}) {
  const t = copy[lang];
  const live = prices.filter((q) => q.timestamp);
  const providers = [...new Set(live.map((q) => q.provider))].join(" / ");
  const missing = prices.length - live.length;
  return (
    <div className="feed">
      <div role="status">
        <div className={"status " + (missing ? "stale" : "")}>
          {live.length > 0 ? (
            <>
              {providers} · {t.delayed}
              {missing > 0 && " · " + missing + " " + t.fallback.toLowerCase()}
            </>
          ) : busy ? (
            t.loading
          ) : (
            t.fallback
          )}
        </div>
        <p>
          {live.length
            ? t.latest +
              " · " +
              date(Math.max(...live.map((q) => q.timestamp!)), lang, true)
            : t.dateLabel}
        </p>
      </div>
      <button
        aria-label={t.refresh}
        title={t.refresh}
        disabled={busy}
        onClick={refresh}
      >
        <RefreshCw size={16} />
      </button>
    </div>
  );
}

function path(prices: number[], y: (n: number) => number, width: number) {
  return prices
    .map(
      (v, i) =>
        (i ? "L" : "M") +
        ((i * width) / Math.max(1, prices.length - 1)).toFixed(2) +
        " " +
        y(v).toFixed(2),
    )
    .join(" ");
}
export function Spark({ values }: { values: number[] }) {
  const id = useId();
  if (values.length < 2) return <div className="no-spark">—</div>;
  const low = Math.min(...values),
    high = Math.max(...values);
  const line = path(
    values,
    (v) => (high === low ? 19 : 35 - ((v - low) / (high - low)) * 32),
    140,
  );
  return (
    <svg
      className={"spark " + tone(values.at(-1)! - values[0])}
      viewBox="0 0 140 42"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={line + " L140 42H0Z"} fill={"url(#" + id + ")"} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Plot({
  bars,
  baseline,
  lang,
}: {
  bars: History["bars"];
  baseline?: number;
  lang: Lang;
}) {
  const [index, setIndex] = useState<number>();
  const id = useId(),
    t = copy[lang];
  const values = bars.map((b) => b.close);
  const low = Math.min(...values, baseline ?? Infinity),
    high = Math.max(...values, baseline ?? -Infinity);
  const span = high - low || high * 0.02;
  const min = low - span * 0.12,
    max = high + span * 0.12;
  const y = (price: number) => (200 * (max - price)) / (max - min);
  const line = path(values, y, 600);
  const bar = index == null ? null : bars[index];
  const x = ((index ?? 0) / Math.max(1, bars.length - 1)) * 100;
  function inspect(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const position = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );
    setIndex(Math.round(position * (bars.length - 1)));
  }
  const ticks = Array.from(
    new Set([0, Math.floor(bars.length / 2), bars.length - 1]),
  );
  return (
    <div className="plot">
      <div
        className="canvas"
        role="slider"
        tabIndex={0}
        aria-label={t.selectPoint}
        aria-valuemin={0}
        aria-valuemax={bars.length - 1}
        aria-valuenow={index ?? bars.length - 1}
        aria-valuetext={
          date((bar ?? bars.at(-1)!).timestamp, lang) +
          " " +
          number(bar?.close ?? values.at(-1)!, lang)
        }
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            setIndex(
              Math.min(
                bars.length - 1,
                Math.max(
                  0,
                  (index ?? bars.length - 1) + (e.key === "ArrowLeft" ? -1 : 1),
                ),
              ),
            );
          }
        }}
        onBlur={() => setIndex(undefined)}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") setIndex(undefined);
        }}
        onPointerDown={inspect}
        onPointerMove={inspect}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="gridline" style={{ top: i * 25 + "%" }} key={i}>
            <span>{number(max - ((max - min) * i) / 4, lang)}</span>
          </div>
        ))}
        <svg
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
          className={tone(values.at(-1)! - values[0])}
          aria-hidden
        >
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".24" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={line + " L600 200H0Z"} fill={"url(#" + id + ")"} />
          <path
            d={line}
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            fill="none"
            strokeLinejoin="round"
          />
        </svg>
        {baseline != null && (
          <div className="reference" style={{ top: y(baseline) / 2 + "%" }}>
            <span>
              {t.baseline} · {number(baseline, lang)}
            </span>
          </div>
        )}
        {bar && (
          <>
            <div className="hair" style={{ left: x + "%" }}>
              <i style={{ top: y(bar.close) / 2 + "%" }} />
            </div>
            <div
              className="horizontal"
              style={{ top: y(bar.close) / 2 + "%" }}
            />
            <div
              className={y(bar.close) < 100 ? "tooltip below" : "tooltip"}
              style={x > 50 ? { left: 0 } : { right: 0 }}
            >
              {date(bar.timestamp, lang)}
              <b>${number(bar.close, lang)}</b>
              {(["open", "high", "low", "close", "volume"] as const).map(
                (k) =>
                  bar[k] != null && (
                    <div key={k}>
                      {t[k]}
                      <span>
                        {k === "volume"
                          ? bar[k].toLocaleString(locale(lang))
                          : number(bar[k], lang)}
                      </span>
                    </div>
                  ),
              )}
            </div>
          </>
        )}
      </div>
      <div className="axis">
        {ticks.map((i) => (
          <span key={i}>{date(bars[i].timestamp, lang, false, true)}</span>
        ))}
      </div>
    </div>
  );
}

export function PricePanel({ quote: q, lang }: { quote: Quote; lang: Lang }) {
  const t = copy[lang];
  const [range, setRange] = useState<Range>("1M");
  const [show, setShow] = useState(false);
  const [history, setHistory] = useState<History | null>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/history/" + q.ticker + "?range=" + range, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted) setHistory(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHistory(null);
      });
    return () => controller.abort();
  }, [q.ticker, range, retry]);
  return (
    <article className="panel">
      <div className="metrics">
        <div>
          <small>
            {t.price} · {q.currency}
          </small>
          <b>{number(q.price, lang)}</b>
        </div>
        <div>
          <small>{t.day}</small>
          <Change
            value={q.changePercent}
            amount={q.change ?? undefined}
            lang={lang}
          />
        </div>
        <div>
          <small>{t.vsBase}</small>
          <Change
            value={q.delta?.percent}
            amount={q.delta?.amount}
            lang={lang}
          />
        </div>
      </div>
      <p>
        {q.timestamp
          ? [
              q.provider,
              q.exchange,
              t[q.marketState],
              q.previousClose != null &&
                t.prev + " $" + number(q.previousClose, lang),
              t.delayed,
              t.asOf + " " + date(q.timestamp, lang, true),
            ]
              .filter(Boolean)
              .join(" · ")
          : t.fallback}
      </p>
      <div className="chartHead">
        <div className="switch">
          {ranges.map((r) => (
            <button
              key={r}
              aria-pressed={range === r}
              onClick={() => {
                if (r !== range) {
                  setHistory(undefined);
                  setRange(r);
                }
              }}
            >
              {r}
            </button>
          ))}
        </div>
        {history?.returnPercent != null && (
          <div title={t.period}>
            {range} <Change value={history.returnPercent} lang={lang} />
          </div>
        )}
      </div>
      {history === undefined ? (
        <div className="skeleton" role="status" aria-label={t.historyLoading} />
      ) : history?.bars?.length ? (
        <Plot
          bars={history.bars}
          baseline={show ? q.baseline : undefined}
          lang={lang}
        />
      ) : (
        <div className="unavailable">
          <ChartNoAxesCombined />
          {t.chartError}
          <button
            onClick={() => {
              setHistory(undefined);
              setRetry((v) => v + 1);
            }}
          >
            {t.retry}
          </button>
        </div>
      )}
      {!!history?.bars?.length && (
        <div className="chartFoot">
          <label>
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />{" "}
            {t.showBase}
          </label>
          <small>
            {t.trend} · {history.provider} · {history.currency}
          </small>
        </div>
      )}
    </article>
  );
}
