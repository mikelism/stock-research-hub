import test from "node:test";
import assert from "node:assert/strict";
import { stocks, models, ranks, sectors, pair } from "./app/data.ts";
import {
  baseline,
  delta,
  findStock,
  isRange,
  ranges,
  fallback,
} from "./app/market.ts";
import { copy } from "./app/copy.ts";
import { normalizeQuote, normalizeHistory } from "./app/api/feed.ts";
import { GET as historyRoute } from "./app/api/history/[ticker]/route.ts";

const ids = (list) => list.map((s) => s.id).sort();
const words = (s) => s.split(" ").sort();
const translated = (x) => {
  for (const l of ["nb", "en"]) assert.ok(x[l].trim());
  assert.notEqual(x.nb, x.en);
};
test("20 unique tickers and bilingual fields", () => {
  assert.deepEqual(
    ids(stocks),
    words(
      "PANW RBRK FTNT CRWD NET NTSK SAIL OKTA S LLY SOFI RKLB TSM GEV MELI AXON ALNY NVDA ETN V",
    ),
  );
  for (const s of stocks) {
    for (const x of [
      s.moat,
      s.risks,
      s.catalysts,
      s.valuation,
      pair(sectors[s.sector]),
    ])
      translated(x);
    for (const m of models) {
      assert.equal(!!s.analysis[m], !!s.multiple[m]);
      if (s.analysis[m]) translated(s.analysis[m]);
    }
    assert.ok(s.analysis.astra || s.analysis.gemini);
  }
});
test("model membership and consensus", () => {
  assert.deepEqual(
    ids(stocks.filter((s) => s.analysis.astra && s.analysis.gemini)),
    words("PANW RBRK FTNT CRWD LLY SOFI RKLB"),
  );
  assert.deepEqual(
    ids(stocks.filter((s) => !s.analysis.gemini)),
    words("S OKTA NVDA ETN V"),
  );
  assert.deepEqual(
    ids(stocks.filter((s) => !s.analysis.astra)),
    words("NET NTSK SAIL TSM GEV MELI AXON ALNY"),
  );
});
test("four ranked shortlists", () => {
  assert.deepEqual(ranks, {
    cyber: {
      gemini: ["PANW", "RBRK", "CRWD"],
      astra: ["FTNT", "PANW", "RBRK"],
    },
    broad: { gemini: ["TSM", "GEV", "MELI"], astra: ["NVDA", "ETN", "SOFI"] },
  });
  for (const s of stocks)
    assert.equal(
      s.top,
      models.some((m) => ranks[s.round][m].includes(s.id)),
    );
});
test("all discrepant quotes retain both figures and estimates remain ranges", () => {
  assert.deepEqual(
    Object.fromEntries(
      stocks
        .filter((s) => s.estimate)
        .map((s) => [s.id, [s.price, s.estimate]]),
    ),
    {
      PANW: ["465.99", "455–460"],
      FTNT: ["179.48", "178–179"],
      RBRK: ["119.68", "104"],
      CRWD: ["241.10", "225–235"],
    },
  );
  assert.deepEqual(
    ids(stocks.filter((s) => s.price.includes("–"))),
    words("NET SAIL NTSK"),
  );
});

test("only exact research symbols and supported ranges are valid", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => {
    throw Error("Unexpected fetch");
  });
  for (const stock of stocks) assert.equal(findStock(stock.id), stock);
  assert.deepEqual(ranges, ["1M", "3M", "6M", "YTD", "1Y"]);
  for (const range of ranges) assert.ok(isRange(range));
  const get = (ticker, query) =>
    historyRoute(new Request("http://localhost/api/history/test?" + query), {
      params: Promise.resolve({ ticker }),
    });
  for (const id of [
    "",
    "NVDA ",
    "nvda",
    "AAPL",
    "__proto__",
    "constructor",
    "../NVDA",
    "https://example.com",
  ]) {
    assert.equal(findStock(id), undefined);
    assert.equal((await get(id, "range=1M")).status, 400);
  }
  for (const bad of [null, "", "6m", "01M", "1D", "__proto__", "1M&range=3M"]) {
    assert.equal(isRange(bad), false);
    assert.equal(
      (await get("NVDA", bad === null ? "" : "range=" + bad)).status,
      400,
    );
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("close and midpoint baselines retain the original text and calculate signed deltas", () => {
  assert.equal(baseline("241.10"), 241.1);
  for (const [id, mid] of Object.entries({
    NET: 346.5,
    NTSK: 35.5,
    SAIL: 23.5,
  })) {
    const s = findStock(id);
    assert.equal(baseline(s.price), mid);
    assert.equal(fallback(s).baselineText, s.price);
  }
  assert.deepEqual(delta(90, 100), { amount: -10, percent: -10 });
  assert.deepEqual(delta(1.2, 1.2), { amount: 0, percent: 0 });
  assert.deepEqual(delta(519.75, 346.5), { amount: 173.25, percent: 50 });
});

const fixture = (symbol = "NET") => ({
  meta: {
    symbol,
    currency: "USD",
    exchangeName: "NYQ",
    regularMarketTime: 1700259300,
    regularMarketPrice: 110,
    chartPreviousClose: 40,
  },
  timestamp: [1700000000, 1700086400, 1700172800, 1700259200],
  indicators: {
    quote: [
      {
        close: [88, null, 100, 110],
        open: [86, 1, 99, 100],
        high: [90, 1, 102, 111],
        low: [84, 1, 98, 99],
        volume: [0, 10, null, 12345],
      },
    ],
  },
});
const net = findStock("NET");
test("daily change uses the prior session even if the current bar is absent", () => {
  const data = fixture();
  const quote = normalizeQuote(net, data);
  assert.equal(quote.previousClose, 100);
  assert.equal(quote.change, 10);
  assert.equal(quote.changePercent, 10);
  assert.equal(quote.exchange, "NYQ");
  assert.equal(quote.timestamp, data.meta.regularMarketTime);
  assert.deepEqual(quote.sparkline, [88, 100, 110]);
  assert.deepEqual(quote.delta, delta(110, 346.5));
  data.indicators.quote[0].close[3] = null;
  assert.equal(normalizeQuote(net, data).previousClose, 100);
});
test("history preserves OHLCV alignment through gaps and computes first-to-last return", () => {
  const h = normalizeHistory(net, "3M", fixture());
  assert.equal(h.bars.length, 3);
  assert.equal(h.startPrice, 88);
  assert.equal(h.endPrice, 110);
  assert.equal(h.returnPercent, 25);
  assert.equal(h.bars[0].volume, 0);
  assert.equal(h.bars[1].volume, null);
  assert.deepEqual(h.bars[2], {
    timestamp: 1700259200,
    close: 110,
    open: 100,
    low: 99,
    high: 111,
    volume: 12345,
  });
  assert.equal(h.timestamp, h.bars.at(-1).timestamp);
  assert.equal(h.provider, "Yahoo Finance");
  assert.equal(h.currency, "USD");
});
test("rejects invalid instruments, missing closes, chronology errors and malformed quotes", () => {
  for (const mutate of [
    (d) => (d.meta.symbol = "FAKE"),
    (d) => (d.meta.currency = "EUR"),
    (d) => d.timestamp.reverse(),
    (d) => (d.indicators.quote[0].close = [null, -1, NaN, Infinity]),
    (d) => (d.meta.regularMarketPrice = 0),
    (d) => (d.meta.regularMarketTime = null),
  ]) {
    const d = fixture();
    mutate(d);
    assert.throws(() => normalizeQuote(net, d));
  }
});
function setProvider(t, key) {
  const old = process.env.FINNHUB_API_KEY;
  process.env.FINNHUB_API_KEY = key;
  t.after(() => {
    if (old === undefined) delete process.env.FINNHUB_API_KEY;
    else process.env.FINNHUB_API_KEY = old;
  });
}
test("rate limits and timeouts yield explicit baselines, never synthetic returns", async (t) => {
  setProvider(t, "");
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    if (url.includes("query1")) return new Response(null, { status: 429 });
    throw new DOMException("Timeout", "TimeoutError");
  });
  const { getQuotes, getHistory } = await import("./app/api/feed.ts?outage");
  assert.deepEqual(await getQuotes(), stocks.map(fallback));
  const h = await getHistory(net, "6M");
  assert.deepEqual(h.bars, []);
  assert.equal(h.baseline, 346.5);
  assert.equal(h.returnPercent, null);
  assert.equal(h.timestamp, null);
  assert.equal(h.provider, "baseline");
  assert.equal(fetch.mock.callCount(), 42);
});
test("bounded requests retry on query2, isolate individual failures and coalesce cache misses", async (t) => {
  setProvider(t, "");
  let active = 0,
    peak = 0;
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    peak = Math.max(peak, ++active);
    await new Promise((resolve) => setTimeout(resolve, 2));
    active--;
    const ticker = new URL(url).pathname.split("/").at(-1);
    if (url.includes("query1") || ticker === "NET")
      return Response.json({ chart: { result: null } });
    return Response.json({ chart: { result: [fixture(ticker)] } });
  });
  const { getQuotes, getHistory } = await import("./app/api/feed.ts?retry");
  const [list, duplicate] = await Promise.all([getQuotes(), getQuotes()]);
  assert.equal(duplicate, list);
  assert.equal(await getQuotes(), list);
  assert.equal(list.filter((q) => q.provider === "Yahoo Finance").length, 19);
  assert.deepEqual(
    list.find((q) => q.ticker === "NET"),
    fallback(net),
  );
  assert.equal(peak, 5);
  assert.equal(fetch.mock.callCount(), 40);
  const stock = findStock("V");
  const h = await getHistory(stock, "YTD");
  assert.equal(await getHistory(stock, "YTD"), h);
  assert.equal(h.returnPercent, 25);
  assert.equal(fetch.mock.callCount(), 42);
  assert.ok(
    fetch.mock.calls.every(
      ({ arguments: [url, options] }) =>
        options.signal &&
        options.headers["User-Agent"] &&
        url.startsWith("https://query"),
    ),
  );
});
test("optional Finnhub overrides quotes only, with Yahoo recovery", async (t) => {
  setProvider(t, "test-only");
  t.mock.method(globalThis, "fetch", async (url) => {
    const u = new URL(url);
    if (u.hostname === "finnhub.io")
      return Response.json(
        u.searchParams.get("symbol") === "NET"
          ? { c: 120, pc: 100, t: 1700259301 }
          : { c: 0 },
      );
    return Response.json({
      chart: { result: [fixture(u.pathname.split("/").at(-1))] },
    });
  });
  const { getQuotes } = await import("./app/api/feed.ts?optional");
  const list = await getQuotes();
  const q = list.find((q) => q.ticker === "NET");
  assert.equal(q.provider, "Finnhub");
  assert.equal(q.changePercent, 20);
  assert.deepEqual(q.sparkline, [88, 100, 110]);
  assert.equal(list.filter((q) => q.provider === "Yahoo Finance").length, 19);
  assert.ok(!JSON.stringify(list).includes("test-only"));
});
test("a cached outage recovers after ten seconds and a healthy series lasts two minutes", async (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  let offline = true;
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    offline
      ? new Response(null, { status: 429 })
      : Response.json({ chart: { result: [fixture()] } }),
  );
  const { getHistory } = await import("./app/api/feed.ts?expiry");
  const load = () => getHistory(net, "1M");
  assert.equal((await load()).provider, "baseline");
  offline = false;
  now += 9999;
  assert.equal((await load()).provider, "baseline");
  now++;
  const healthy = await load();
  assert.equal(healthy.provider, "Yahoo Finance");
  now += 119999;
  assert.equal(await load(), healthy);
  now++;
  assert.notEqual(await load(), healthy);
  assert.equal(fetch.mock.callCount(), 4);
});

test("all UI keys have non-empty Bokmål and English copy", () => {
  assert.deepEqual(Object.keys(copy.nb).sort(), Object.keys(copy.en).sort());
  for (const lang of ["nb", "en"])
    for (const value of Object.values(copy[lang])) assert.ok(value.trim());
});
