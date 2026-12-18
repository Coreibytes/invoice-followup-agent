const {test} = require("node:test");
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");
const read = file => require("node:fs").readFileSync("site/" + file, "utf8");
const html = read("index.html").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const data = read("data.js"), app = read("app.js");

for (const [name, mutate] of Object.entries({
  "no saved decisions": w => delete w.DEMO,
  "mixed script versions": w => w.DEMO.version.app = "old",
  "mixed HTML versions": w => w.document.documentElement.dataset.replay = "old",
  "mixed policy versions": w => w.DEMO.version.policy = "old",
  "incomplete gates": w => w.DEMO.evals.gates = {},
  "incorrect subtotal": w => w.DEMO.facts.totals.drafts.cents++,
  "incorrect invoice balance": w => {
    for (const v of ["v1","v2"]) {
      const i = w.DEMO[v].items.find(i => i.invoice === "INV-2043");
      i.amount_cents += 99;
      i.amount = i.amount.replace(".00", ".99");
    }
  }
})) {
  test("Replay stays closed with " + name, t => {
    const dom = new JSDOM(html, {url:"https://example.invalid/#lab", runScripts:"outside-only"});
    const w = dom.window, d = w.document;
    t.after(() => w.close());
    w.eval(data);
    mutate(w);
    w.eval(app);
    assert.ok(d.querySelector("#integrity.bad"));
    assert.ok(d.querySelector("main").hidden && d.querySelector("#nav").parentElement.hidden);
    assert.ok(!d.querySelector("#retry").hidden && d.querySelector("#retry").getAttribute("href"));
    assert.equal(d.querySelector("#b-run").onclick, null);
  });
}

test("Review labels match permissions and an extension draft is not a send", t => {
  const dom = new JSDOM(html, {url:"https://example.invalid/#lab", runScripts:"outside-only"});
  const w = dom.window, d = w.document;
  t.after(() => w.close());
  w.scrollTo = () => {};
  w.eval(data);
  w.eval(app);
  const el = id => d.getElementById(id);
  function select(id, value) {
    el(id).value = value;
    assert.equal(el(id).value, value);
    el(id).dispatchEvent(new w.Event("change", {bubbles: true}));
  }
  const card = id => [...el("inbox").querySelectorAll(".card")].find(c => c.textContent.startsWith(id));
  el("b-run").click();
  assert.equal(card("INV-2043").querySelector(".chip").textContent, "Clerk or manager");
  assert.equal(card("INV-2043").querySelector("button").disabled, false);
  assert.equal(card("INV-2048").querySelector(".chip").textContent, "Manager only");
  assert.equal(card("INV-2048").querySelector("button").disabled, true);
  select("s-role", "ar_manager");
  assert.equal(card("INV-2043").querySelector("button").disabled, false);
  assert.equal(card("INV-2048").querySelector("button").disabled, false);
  el("t-why").click();
  select("trace-invoice", "INV-2048");
  const text = el("why-lines").textContent;
  assert.match(text, /drafted an extension offer/i);
  assert.match(text, /manager must approve/i);
  assert.doesNotMatch(text, /send reminder|extension_offer|extension_request/i);
});
