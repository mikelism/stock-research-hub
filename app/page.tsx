"use client";
import { useEffect, useRef, useState } from "react";
import {
  ChartNoAxesColumnIncreasing,
  LayoutGrid,
  Search,
  ChartColumn,
  Info,
  CalendarDays,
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
const consensus = stocks.filter((s) => s.both);
const find = (id: string) => stocks.find((s) => s.id === id);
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
  const [lang, L] = useState<"nb" | "en">("nb"),
    [tab, T] = useState(0),
    [round, R] = useState<Stock["round"]>("cyber"),
    [q, Q] = useState(""),
    [research, D] = useState(""),
    [sector, S] = useState(""),
    [model, M] = useState(""),
    [bucket, B] = useState(""),
    [top, P] = useState(false),
    [sort, O] = useState("0"),
    [stock, A] = useState<Stock>();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const sync = () => A(find(location.hash.slice(1)));
    sync();
    window.addEventListener("hashchange", sync);
    if (localStorage.getItem("lang") === "en") L("en");
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (stock) {
      ref.current?.showModal();
      ref.current?.scrollTo(0, 0);
    } else ref.current?.close();
  }, [stock]);
  const t = (nb: string, en: string) => (lang === "nb" ? nb : en);
  const money = (v: string) =>
    v.includes("–")
      ? "≈ $" + v
      : "$" + Number(v).toLocaleString(lang, { minimumFractionDigits: 2 });
  const price = (s: Stock) => (
    <span className="price">
      {money(s.price)}
      {s.estimate && (
        <TriangleAlert
          aria-label={t("Kursavvik", "Price discrepancy")}
          size={14}
          color="#ba7205"
        />
      )}
    </span>
  );
  const growth = (s: Stock) =>
    "+" + Number(s.growth).toLocaleString(lang) + "%";
  const sec = (s: Stock) => pair(sectors[+s.sector])[lang];
  const rounds = {
    cyber: pair(sectors[0])[lang],
    broad: t("Alle sektorer", "All-sector"),
  };
  const buckets = {
    C: t("Etablert leder", "Core Leader"),
    H: t("Høyt potensial", "High-Upside"),
  };
  const both = t("Konsensus", "Consensus"),
    unique = t("Unikt valg", "Unique pick"),
    warning = t(
      "Kun for analyse — ikke finansielle råd",
      "Research only — not financial advice",
    ),
    date = t("17. des. 2026", "Dec 17, 2026"),
    growthLabel = t("Omsetningsvekst", "Revenue growth");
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
        ]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "1"
        ? a.id.localeCompare(b.id)
        : sort === "2"
          ? sec(a).localeCompare(sec(b), lang)
          : sort === "0"
            ? +b.both - +a.both
            : (parseFloat(a.price) - parseFloat(b.price)) *
              (sort === "3" ? -1 : 1),
    );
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
          {t("Topp 3 per modell", "Top 3 by model")}
        </h2>
        <div className="switch">
          {(["cyber", "broad"] as const).map((r) => (
            <button key={r} aria-pressed={round === r} onClick={() => R(r)}>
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
                  <b>{i + 1}</b>
                  <Mark s={s} />
                  <b>{id}</b>
                  <span className="truncate">{s.name}</span>
                  {price(s)}
                  <ChevronRight size={16} />
                </a>
              );
            })}
          </article>
        ))}
      </div>
    </section>
  );
  const legend = t(
    "F = forventet P/E · P/E = siste 12 måneder · A = P/E basert på justert resultatprognose · S = kurs mot forventet omsetning · EV/F = selskapsverdi mot forventet omsetning · EV/S = selskapsverdi mot omsetning · P/S = kurs mot omsetning · 26/27 angir regnskapsår.",
    "F = forward P/E · P/E = trailing 12 months · A = P/E on guided adjusted earnings · S = price to projected sales · EV/F = enterprise value to forward sales · EV/S = enterprise value to sales · P/S = price to sales · 26/27 denotes fiscal year.",
  );
  const close = () => {
    history.replaceState(null, "", location.pathname + location.search);
    A(undefined);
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
                  T(i);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon size={16} />
                {
                  [
                    t("Oversikt", "Overview"),
                    t("Utforsk", "Explorer"),
                    t("Sammenlign", "Compare"),
                  ][i]
                }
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
                  L(l);
                  localStorage.setItem("lang", l);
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
            <h1>
              {
                [
                  t("Aksjeanalyse", "Stock research"),
                  t("Utforsk aksjer", "Stock explorer"),
                  t("Modellsammenligning", "Model comparison"),
                ][tab]
              }
            </h1>
            <p>
              {t(
                "20 aksjer fra 2 analyserunder med Gemini 4 Neon og GPT 6.3 Astra",
                "20 stocks across 2 research rounds with Gemini 4 Neon and GPT 6.3 Astra",
              )}
            </p>
          </div>
          <small>
            <CalendarDays size={16} />
            {t("Børsslutt", "Market close")} · {date}
          </small>
        </div>
        {tab === 0 && (
          <>
            <section>
              <div className="heading">
                <h2>
                  <Layers color="#00896c" />
                  {t("Felles valg", "Shared picks")} <em>{consensus.length}</em>
                </h2>
                <small>
                  {t("Valgt av begge modellene", "Picked by both models")}
                </small>
              </div>
              <div className="cards">
                {consensus.map((s) => (
                  <a key={s.id} href={"#" + s.id}>
                    <div className="flex items-center gap-2">
                      <Mark s={s} />
                      <b>{s.id}</b>
                    </div>
                    <p className="truncate">{s.name}</p>
                    {price(s)}
                    <div className="growth">
                      {growth(s)} <span>{t("omsetning", "revenue")}</span>
                    </div>
                  </a>
                ))}
              </div>
              <small className="note">
                <TriangleAlert size={14} color="#ba7205" />
                {t(
                  "Kursavvik mellom kildene. Åpne aksjen for detaljer.",
                  "Sources differ on price. Open the stock for details.",
                )}
              </small>
            </section>
            {podium}
          </>
        )}
        {tab !== 2 ? (
          <section>
            <div className="heading">
              <h2>
                <Search />
                {t("Aksjeutforsker", "Explore stocks")}{" "}
                <em>{filtered.length}</em>
              </h2>
              <button
                onClick={() => {
                  Q("");
                  S("");
                  D("");
                  B("");
                  M("");
                  P(false);
                  O("0");
                }}
              >
                {t("Nullstill filtre", "Reset filters")}
              </button>
            </div>
            <div className="filters">
              <label className="search">
                <Search size={17} />
                <input
                  type="search"
                  aria-label={t("Søk", "Search")}
                  placeholder={t(
                    "Søk etter aksje, sektor eller nøkkelord",
                    "Search ticker, sector or keyword",
                  )}
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
              </label>
              {select(t("Alle runder", "All rounds"), research, D, rounds)}
              {select(
                t("Sektor", "Sector"),
                sector,
                S,
                Object.fromEntries(sectors.map((v, i) => [i, pair(v)[lang]])),
              )}
              {select(t("Alle modeller", "All models"), model, M, {
                both,
                ...names,
              })}
              {select(t("Kategori", "Bucket"), bucket, B, buckets)}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={top}
                  onChange={(e) => P(e.target.checked)}
                />
                {t("Kun topp 3", "Top 3 only")}
              </label>
              {select(
                t("Sorter", "Sort"),
                sort,
                O,
                [
                  t("Konsensus først", "Consensus first"),
                  "Ticker A–Z",
                  t("Sektor", "Sector"),
                  t("Høyeste kurs", "Highest price"),
                  t("Laveste kurs", "Lowest price"),
                ].reduce<Record<string, string>>(
                  (a, v, i) => ({ ...a, [i]: v }),
                  {},
                ),
                false,
              )}
            </div>
            <article>
              <div className="row labels">
                <span>{t("Selskap", "Company")}</span>
                <span>{t("Sektor", "Sector")}</span>
                <span>{t("Modell", "Model")}</span>
                <span>{t("Kategori", "Bucket")}</span>
                <span>USD</span>
                <span>{growthLabel}</span>
              </div>
              {filtered.map((s) => (
                <a className="row" key={s.id} href={"#" + s.id}>
                  <div className="flex gap-3 items-center">
                    <Mark s={s} />
                    <div>
                      <b>{s.id}</b>
                      <p>{s.name}</p>
                    </div>
                  </div>
                  <span>{sec(s)}</span>
                  <div>
                    {s.both ? (
                      <em>{both}</em>
                    ) : (
                      <Brand m={s.analysis.astra ? "astra" : "gemini"} />
                    )}
                  </div>
                  <span>{buckets[s.bucket as "C" | "H"]}</span>
                  {price(s)}
                  <b className="growth">
                    {growth(s)}{" "}
                    <span className="mobile">{t("omsetning", "revenue")}</span>
                  </b>
                  <ChevronRight size={16} />
                </a>
              ))}
              {!filtered.length && (
                <p className="p-6">
                  {t(
                    "Ingen treff. Prøv færre filtre.",
                    "No matches. Try fewer filters.",
                  )}
                </p>
              )}
            </article>
            <p className="mt-3">
              {t(
                "Vekst mot samme kvartal året før. SOFI viser justerte nettoinntekter, ALNY produktsalg og RKLB tall før Iridium. ≈ angir anslag.",
                "Growth versus the same quarter last year. SOFI uses adjusted net revenue, ALNY product sales and RKLB pre-Iridium figures. ≈ indicates estimates.",
              )}
            </p>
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
                    <h2>
                      {i ? t("Kategori", "Bucket") : t("Sektor", "Sector")}
                    </h2>
                    <div className="flex gap-4 my-4">
                      {models.map((m) => (
                        <Brand key={m} m={m} />
                      ))}
                    </div>
                    {group.map(({ label, list }) => (
                      <div key={label} className="bar">
                        <span>
                          {label} · {list.filter((s) => s.both).length}{" "}
                          {t("felles", "shared")}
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
                        <h2 className="mt-8">
                          {t("Felles toppvalg", "Top 3 overlap")}
                        </h2>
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
              <h2>{t("Verdsettelse", "Valuation")}</h2>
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
          <p className="mb-2">
            {t(
              "Tall og vurderinger er hentet fra fire modellrapporter og er ikke kontrollert på nytt. Intervaller sorteres etter laveste kurs.",
              "Figures and opinions come from four model reports and have not been independently verified. Ranges sort by their lower bound.",
            )}
          </p>
          {warning} · {date} · USD
        </footer>
      </main>
      <dialog
        ref={ref}
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {stock && (
          <div className="detail">
            <button
              className="float-right"
              aria-label={t("Lukk", "Close")}
              onClick={close}
            >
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
            <div className="stats">
              <div>
                {price(stock)}
                <p>
                  {stock.price.includes("–")
                    ? t("Anslag fra Gemini", "Gemini estimate")
                    : t("Sluttkurs", "Close")}{" "}
                  · {date}
                </p>
              </div>
              <div>
                <b className="growth">{growth(stock)}</b>
                <p>
                  {growthLabel} · {t("kvartal mot året før", "quarter YoY")}
                </p>
              </div>
            </div>
            <p>
              {
                (
                  {
                    SOFI: t("Justerte nettoinntekter", "Adjusted net revenue"),
                    ALNY: t("Netto produktsalg", "Net product sales"),
                    RKLB: t("Før Iridium", "Pre-Iridium"),
                    TSM: "USD",
                    MELI: "USD",
                  } as Record<string, string>
                )[stock.id]
              }
            </p>
            {stock.estimate && (
              <aside>
                {t("Kursavvik", "Price discrepancy")} · Astra (Finnhub){" "}
                {money(stock.price)} · Gemini ≈ ${stock.estimate}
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
                        {t("Markedsverdi", "Market cap")} ·{" "}
                        {stock.cap[m] || t("Ikke oppgitt", "Not reported")}
                      </p>
                      {m === "astra" && stock.ttm && (
                        <p>
                          {t(
                            "Vekst siste 12 md. i omsetning / resultat per aksje (%)",
                            "TTM revenue / EPS growth (%)",
                          )}{" "}
                          · {stock.ttm}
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
                        {t("Les analysen", "Read report")} ↗
                      </a>
                    </article>
                  ),
              )}
            </div>
            {stock.id === "S" && (
              <p>
                {t(
                  "Gemini nevner en markedsverdi på ca. 11 mrd. USD som en sidekommentar.",
                  "Gemini mentions an approximate $11B cap in passing.",
                )}
              </p>
            )}
            {[
              t("Konkurransefortrinn", "Moat"),
              t("Vekstdrivere 2026–2027", "2026–2027 catalysts"),
              t("Verdsettelse", "Valuation"),
              t("Risiko", "Risks"),
            ].map((v, i) => (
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
              {legend} USD · B = {t("milliarder", "billion")} · T ={" "}
              {t("billioner", "trillion")}
            </small>
            <p className="mt-4">
              {t("Kurskilde", "Price source")} ·{" "}
              {stock.price.includes("–")
                ? t(
                    "Gemini oppga bare et intervall og ingen direkte kildelenke.",
                    "Gemini supplied only a range and no direct source link.",
                  )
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
                {t("Oppkjøpsmelding", "Acquisition announcement")} ↗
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
