import test from "node:test";
import assert from "node:assert/strict";
import { stocks, models, ranks, sectors, pair } from "./app/data.ts";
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
