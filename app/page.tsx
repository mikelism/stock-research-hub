"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ChartNoAxesColumnIncreasing,
  LayoutGrid,
  Search,
  ChartColumn,
  Info,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  Trophy,
  Layers,
  TriangleAlert,
  X,
  ArrowUpRight,
  Sparkles,
  Orbit,
  ChevronsRight,
  Boxes,
  Grid3x3,
  Bird,
  Pill,
  Grip,
  Rocket,
  ArrowUpDown,
} from "lucide-react";
import {
  stocks,
  sectors,
  ranks,
  threads,
  models,
  pair,
  type Stock,
  type Model,
} from "./data";
import { findStock as find } from "./market";
import {
  Change,
  FeedStatus,
  number,
  PricePanel,
  Spark,
  usePrices,
} from "./prices";
import { copy } from "./copy";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("signal-language", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("signal-language", callback);
  };
}
function language() {
  return localStorage.getItem("lang") === "en"
    ? ("en" as const)
    : ("nb" as const);
}
const consensus = stocks.filter((s) => s.both);
const names = { gemini: "Gemini 4 Neon", astra: "GPT 6.3 Astra" };
function Brand({ m }: { m: Model }) {
  return (
    <strong className={m}>
      {m === "gemini" ? <Sparkles fill="currentColor" /> : <Orbit />}
      {names[m]}
    </strong>
  );
}
function Mark({ s }: { s: Stock }) {
  const Icon = [ChevronsRight, Boxes, Grid3x3, Bird, Pill, Grip, Rocket][
    consensus.indexOf(s)
  ];
  return (
    <span
      className="mark"
      style={{
        background: [
          "#ff6333",
          "#087fc9",
          "#df3641",
          "#c62139",
          "#e34049",
          "#02aaca",
          "#192b42",
        ][consensus.indexOf(s)],
      }}
    >
      {Icon ? <Icon size={21} strokeWidth={2.6} /> : s.id[0]}
    </span>
  );
}
export default function Home() {
  const lang = useSyncExternalStore(subscribe, language, () => "nb" as const);
  const stock = useSyncExternalStore(
    subscribe,
    () => find(location.hash.slice(1)),
    () => undefined,
  );
  const c = copy[lang];
  const feed = usePrices();
  const quote = (s: Stock) => feed.prices.find((q) => q.ticker === s.id)!;
  const [extra, setExtra] = useState(false);
  const [tab, setTab] = useState(0),
    [round, setRound] = useState<Stock["round"]>("cyber"),
    [query, setQuery] = useState(""),
    [research, setResearch] = useState(""),
    [sector, setSector] = useState(""),
    [model, setModel] = useState(""),
    [bucket, setBucket] = useState(""),
    [top, setTop] = useState(false),
    [sort, setSort] = useState("0"),
    [ascending, setAscending] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (stock) {
      ref.current?.showModal();
      ref.current?.scrollTo(0, 0);
    } else ref.current?.close();
  }, [stock]);
  const current = (s: Stock) => {
    const q = quote(s);
    return (
      <span className="price">
        {q.timestamp ? (
          "$" + number(q.price, lang)
        ) : (
          <>
            {money(s.price)}
            <small>{feed.busy ? c.loading : c.fallback}</small>
          </>
        )}
      </span>
    );
  };
  const daily = (s: Stock) => (
    <Change lang={lang} value={quote(s).changePercent} />
  );
  const money = (v: string) =>
    v.includes("–")
      ? "≈ $" + v
      : "$" + Number(v).toLocaleString(lang, { minimumFractionDigits: 2 });
  const price = (s: Stock) => (
    <span className="price">
      {money(s.price)}
      {s.estimate && (
        <TriangleAlert aria-label={c.discrepancy} size={14} color="#ba7205" />
      )}
    </span>
  );
  const growth = (s: Stock) =>
    "+" + Number(s.growth).toLocaleString(lang) + "%";
  const sec = (s: Stock) => pair(sectors[+s.sector])[lang];
  const rounds = {
    cyber: pair(sectors[0])[lang],
    broad: c.broad,
  };
  const buckets = {
    C: c.core,
    H: c.upside,
  };
  const both = c.consensus,
    unique = c.unique,
    warning = c.warning,
    date = c.date,
    growthLabel = c.growth;
  const filtered = stocks
    .filter(
      (s) =>
        (!research || research === s.round) &&
        (!sector || sector === s.sector) &&
        (!model || (model === "both" ? s.both : s.analysis[model as Model])) &&
        (!bucket || bucket === s.bucket) &&
        (!top || s.top) &&
        [
          s.id,
          s.name,
          sec(s),
          s.analysis.astra?.[lang],
          s.analysis.gemini?.[lang],
          s.moat[lang],
          s.catalysts[lang],
          s.risks[lang],
          s.valuation[lang],
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      if (sort === "0") return +b.both - +a.both;
      if (sort === "1") return a.id.localeCompare(b.id);
      if (sort === "2") return sec(a).localeCompare(sec(b), lang);
      const metric = (s: Stock) => {
        const q = quote(s);
        return sort === "3"
          ? q.price
          : sort === "4"
            ? q.changePercent
            : q.delta?.percent;
      };
      const first = metric(a),
        second = metric(b);
      if (first == null || second == null)
        return Number(first == null) - Number(second == null);
      return (second - first) * (ascending ? -1 : 1);
    });
  const select = (
    label: string,
    value: string,
    set: (v: string) => void,
    items: Record<string, string>,
    all = true,
  ) => (
    <label className="select">
      {all ? <ChevronDown size={15} /> : <ArrowUpDown size={15} />}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {all && <option value="">{label}</option>}
        {Object.entries(items).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  const podium = (
    <section>
      <div className="heading">
        <h2>
          <Trophy color="#c38a23" />
          {c.ranked}
        </h2>
        <div className="switch">
          {(["cyber", "broad"] as const).map((r) => (
            <button
              key={r}
              aria-pressed={round === r}
              onClick={() => setRound(r)}
            >
              {rounds[r]}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {models.map((m) => (
          <article key={m}>
            <div className={"model " + m}>
              <Brand m={m} />
            </div>
            {ranks[round][m].map((id, i) => {
              const s = find(id)!;
              return (
                <a key={id} href={"#" + id} className="rank">
                  <b>0{i + 1}</b>
                  <Mark s={s} />
                  <b>{id}</b>
                  <span className="truncate">{s.name}</span>
                  {current(s)}
                  {daily(s)}
                  <ChevronRight size={16} />
                </a>
              );
            })}
          </article>
        ))}
      </div>
    </section>
  );
  const legend = c.legend;
  const close = () => {
    history.replaceState(null, "", location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  return (
    <>
      <header>
        <div className="wrap">
          <div className="logo">
            <ChartNoAxesColumnIncreasing strokeWidth={3} />
            Signal
          </div>
          <nav>
            {[LayoutGrid, Search, ChartColumn].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={tab === i}
                onClick={() => {
                  setTab(i);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon size={16} />
                {[c.overview, c.explorer, c.compare][i]}
              </button>
            ))}
          </nav>
          <small>
            <Info size={14} />
            {warning}
          </small>
          <div className="switch">
            {(["nb", "en"] as const).map((l) => (
              <button
                key={l}
                aria-pressed={lang === l}
                onClick={() => {
                  localStorage.setItem("lang", l);
                  window.dispatchEvent(new Event("signal-language"));
                }}
              >
                {l === "nb" ? "NO" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="heading title">
          <div>
            <h1>{[c.research, c.stockExplorer, c.comparison][tab]}</h1>
            <p className="counts">
              <b>{stocks.length}</b> {c.stocks} <span />{" "}
              <b>{consensus.length}</b> {c.picks} <span />{" "}
              <b>{models.length * Object.keys(ranks).length}</b> {c.lists}
            </p>
          </div>
          <FeedStatus {...feed} lang={lang} />
        </div>
        {tab === 0 && (
          <>
            <section>
              <div className="heading">
                <h2>
                  <Layers className="accent" />
                  {c.sharedPicks} <em>{consensus.length}</em>
                </h2>
                <small>{c.dayAndTrend}</small>
              </div>
              <div className="cards">
                {consensus.map((s) => (
                  <a key={s.id} href={"#" + s.id}>
                    <div className="identity">
                      <Mark s={s} />
                      <b>{s.id}</b>
                    </div>
                    <p className="truncate">{s.name}</p>
                    {current(s)}
                    {daily(s)}
                    <Spark values={quote(s).sparkline} />
                  </a>
                ))}
              </div>
            </section>
            {podium}
          </>
        )}
        {tab !== 2 ? (
          <section>
            <div className="heading">
              <h2>
                <Search />
                {c.explore} <em>{filtered.length}</em>
              </h2>
              <button
                onClick={() => {
                  setQuery("");
                  setSector("");
                  setResearch("");
                  setBucket("");
                  setModel("");
                  setTop(false);
                  setSort("0");
                  setAscending(false);
                  setExtra(false);
                }}
              >
                {c.reset}
              </button>
            </div>
            <div className="filters">
              <div className="switch model-filter">
                {Object.entries({
                  "": c.all,
                  both,
                  gemini: "Gemini",
                  astra: "Astra",
                }).map(([k, name]) => (
                  <button
                    key={k}
                    aria-pressed={model === k}
                    onClick={() => setModel(k)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <label className="search">
                <Search size={17} />
                <input
                  type="search"
                  aria-label={c.search}
                  placeholder={c.placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              {select(
                c.sector,
                sector,
                setSector,
                Object.fromEntries(sectors.map((v, i) => [i, pair(v)[lang]])),
              )}
              {select(
                c.sort,
                sort,
                setSort,
                {
                  "0": c.consensusFirst,
                  "1": c.sortName,
                  "2": c.sector,
                  "3": c.price,
                  "4": c.changeSort,
                  "5": c.baseSort,
                },
                false,
              )}
              {Number(sort) >= 3 && (
                <button
                  className="control"
                  onClick={() => setAscending(!ascending)}
                >
                  {ascending ? "↑ " + c.lowFirst : "↓ " + c.highFirst}
                </button>
              )}
              <button
                className="control"
                aria-expanded={extra}
                onClick={() => setExtra(!extra)}
              >
                <SlidersHorizontal size={15} />
                {c.filters}
                {(research || bucket || top) && " •"}
              </button>
              {extra && (
                <div className="advanced">
                  {select(c.rounds, research, setResearch, rounds)}
                  {select(c.bucket, bucket, setBucket, buckets)}
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={top}
                      onChange={(e) => setTop(e.target.checked)}
                    />
                    {c.top}
                  </label>
                </div>
              )}
            </div>
            <article className="tablePanel">
              <div className="row labels">
                <span>{c.company}</span>
                <span>{c.sector}</span>
                <span>{c.model}</span>
                <span>{c.month}</span>
                <span>{c.price} · USD</span>
                <span>{c.day}</span>
                <span>{c.vsBase}</span>
                <span>{growthLabel}</span>
              </div>
              {filtered.map((s) => (
                <a className="row" key={s.id} href={"#" + s.id}>
                  <div className="identity">
                    <Mark s={s} />
                    <div>
                      <b>{s.id}</b>
                      <p>{s.name}</p>
                    </div>
                  </div>
                  <div className="sector">
                    {sec(s)}
                    <small>{buckets[s.bucket as "C" | "H"]}</small>
                  </div>
                  <div className="coverage">
                    {s.both ? (
                      <em>{both}</em>
                    ) : (
                      <Brand m={s.analysis.astra ? "astra" : "gemini"} />
                    )}
                  </div>
                  <Spark values={quote(s).sparkline} />
                  {current(s)}
                  <div className="today">
                    <small>{c.day}</small>
                    {daily(s)}
                  </div>
                  <div className="delta">
                    <small>{c.vsBase}</small>
                    <Change
                      value={quote(s).delta?.percent}
                      amount={quote(s).delta?.amount}
                      lang={lang}
                    />
                  </div>
                  <div className="growth">
                    <small>{growthLabel}</small>
                    {growth(s)}
                  </div>
                  <ChevronRight size={16} />
                </a>
              ))}
              {!filtered.length && <p className="p-6">{c.empty}</p>}
            </article>
            <p className="mt-3">{c.growthNote}</p>
          </section>
        ) : (
          <>
            <section>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  sectors.map((v, i) => ({
                    label: pair(v)[lang],
                    list: stocks.filter((s) => +s.sector === i),
                  })),
                  Object.entries(buckets).map(([k, label]) => ({
                    label,
                    list: stocks.filter((s) => s.bucket === k),
                  })),
                ].map((group, i) => (
                  <article className="p-5" key={i}>
                    <h2>{i ? c.bucket : c.sector}</h2>
                    <div className="flex gap-4 my-4">
                      {models.map((m) => (
                        <Brand key={m} m={m} />
                      ))}
                    </div>
                    {group.map(({ label, list }) => (
                      <div key={label} className="bar">
                        <span>
                          {label} · {list.filter((s) => s.both).length}{" "}
                          {c.shared}
                        </span>
                        <div>
                          {models.map((m) => {
                            const n = list.filter((s) => s.analysis[m]).length;
                            return (
                              <div
                                className={m + " flex items-center gap-2"}
                                key={m}
                              >
                                <i style={{ width: n * 9 + "%" }} />
                                {n}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    {i === 1 && (
                      <>
                        <h2 className="mt-8">{c.overlap}</h2>
                        {(["cyber", "broad"] as const).map((r) => {
                          const shared = ranks[r].astra.filter((id) =>
                            ranks[r].gemini.includes(id),
                          );
                          return (
                            <p key={r} className="my-4">
                              {rounds[r]} · {shared.length}/3　
                              {shared.join(" · ")}
                            </p>
                          );
                        })}
                      </>
                    )}
                  </article>
                ))}
              </div>
            </section>
            {podium}
            <section>
              <h2>{c.valuation}</h2>
              <p className="my-4">{legend}</p>
              <article>
                <div className="compare">
                  {"Ticker"}
                  <Brand m="gemini" />
                  <Brand m="astra" />
                </div>
                {stocks.map((s) => (
                  <a className="compare" href={"#" + s.id} key={s.id}>
                    <b>{s.id}</b>
                    {models.map((m) => (
                      <span key={m}>{s.multiple[m] || "—"}</span>
                    ))}
                  </a>
                ))}
              </article>
            </section>
          </>
        )}
        <footer>
          <p className="mb-2">{c.researchNote}</p>
          {warning} · {date} · USD
        </footer>
      </main>
      <dialog
        ref={ref}
        aria-label={stock?.name}
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {stock && (
          <div className="detail">
            <button className="close" aria-label={c.dismiss} onClick={close}>
              <X />
            </button>
            <h2>
              <Mark s={stock} />
              {stock.id}
            </h2>
            <h1>{stock.name}</h1>
            <p>
              {sec(stock)} · {buckets[stock.bucket as "C" | "H"]} ·{" "}
              {stock.both ? both : unique}
            </p>
            <PricePanel key={stock.id} quote={quote(stock)} lang={lang} />
            <div className="stats">
              <div>
                {price(stock)}
                <p>
                  {stock.price.includes("–") ? c.estimate : c.closing} · {date}
                </p>
              </div>
              <div>
                <b className="growth">{growth(stock)}</b>
                <p>
                  {growthLabel} · {c.quarter}
                </p>
              </div>
            </div>
            <p>
              {
                (
                  {
                    SOFI: c.netRevenue,
                    ALNY: c.sales,
                    RKLB: c.preIridium,
                    TSM: "USD",
                    MELI: "USD",
                  } as Record<string, string>
                )[stock.id]
              }
            </p>
            {stock.estimate && (
              <aside>
                {c.discrepancy} · Astra (Finnhub) {money(stock.price)} · Gemini
                ≈ ${stock.estimate}
              </aside>
            )}
            <div
              className={stock.both ? "grid md:grid-cols-2 gap-3 my-5" : "my-5"}
            >
              {models.map(
                (m) =>
                  stock.analysis[m] && (
                    <article className="p-4" key={m}>
                      <Brand m={m} />
                      <p className="my-3">{stock.analysis[m][lang]}</p>
                      <b>{stock.multiple[m]}</b>
                      <p>
                        {c.cap} · {stock.cap[m] || c.unreported}
                      </p>
                      {m === "astra" && stock.ttm && (
                        <p>
                          {c.ttm} · {stock.ttm}
                        </p>
                      )}
                      <a
                        className="link"
                        target="_blank"
                        rel="noreferrer"
                        href={
                          "https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3A" +
                          threads[stock.round][m]
                        }
                      >
                        {c.read} ↗
                      </a>
                    </article>
                  ),
              )}
            </div>
            {stock.id === "S" && <p>{c.sentinel}</p>}
            {[c.moat, c.catalysts, c.valuation, c.risks].map((v, i) => (
              <div className="my-4" key={v}>
                <b>{v}</b>
                <p>
                  {
                    [stock.moat, stock.catalysts, stock.valuation, stock.risks][
                      i
                    ][lang]
                  }
                </p>
              </div>
            ))}
            <small>
              {legend} USD · B = {c.billion} · T = {c.trillion}
            </small>
            <p className="mt-4">
              {c.baseSource} ·{" "}
              {stock.price.includes("–")
                ? c.rangeNote
                : stock.round === "cyber"
                  ? "Astra · Finnhub"
                  : [
                      stock.analysis.gemini && "Gemini · Finnhub",
                      stock.analysis.astra && "Astra · Tiingo / Stock Analysis",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
            </p>
            {!stock.price.includes("–") && (
              <a
                target="_blank"
                rel="noreferrer"
                className="link"
                href={"https://" + stock.url}
              >
                {stock.url.split("/")[0]} <ArrowUpRight size={14} />
              </a>
            )}
            {stock.round === "broad" && stock.analysis.astra && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href={
                  "https://stockanalysis.com/stocks/" +
                  stock.id.toLowerCase() +
                  "/"
                }
              >
                Stock Analysis ↗
              </a>
            )}
            {stock.id === "RKLB" && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href="https://www.sec.gov/Archives/edgar/data/1819994/000175392626002444/g086077_8k.htm"
              >
                SEC · Iridium ↗
              </a>
            )}
            {stock.id === "CRWD" && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href="https://ir.zscaler.com/news-releases/news-release-details/zscaler-announces-first-quarter-fiscal-year-2027-financial"
              >
                Zscaler ↗
              </a>
            )}
            {stock.id === "RKLB" && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href="https://www.globenewswire.com/news-release/2026/12/17/3423577/0/en/rocket-lab-completes-iridium-acquisition-creating-an-end-to-end-space-company-that-builds-launches-and-operates-satellite-constellations.html"
              >
                {c.acquisition} ↗
              </a>
            )}
            {stock.round === "cyber" && stock.analysis.astra && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href="https://finnhub.io/"
              >
                Finnhub ↗
              </a>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
