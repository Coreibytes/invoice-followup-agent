// Sanity checks on site/data.js that the browser lab depends on. Run: node scripts/check_page_data.js
const vm = require("vm"), fs = require("fs"), path = require("path");
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "site", "data.js"), "utf8"), ctx);
const D = ctx.window.DEMO, bad = [];
const book = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "evals", "cases", "book.json"), "utf8")).expected;
for (const p of ["v1", "v2"]) {
  const keys = new Set();
  for (const i of D[p].items) {
    if (i.state === "AWAITING_APPROVAL") {
      if (!i.key || !i.draft || !i.role) bad.push(`${p} ${i.invoice}: queued draft is missing key, draft or role`);
      if (keys.has(i.key)) bad.push(`${p} ${i.invoice}: duplicate key`);
      keys.add(i.key);
    }
  }
}
for (const i of D.v2.items) {
  const want = book[i.invoice].outcome, got = { AWAITING_APPROVAL: "send", ESCALATED: "escalate", HELD: "hold", SKIPPED: "skip" }[i.state];
  if (want !== got) bad.push(`v2 ${i.invoice}: expected ${want}, page shows ${got}`);
}
const blob = JSON.stringify(D);
if (/[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(blob.replace(/\b[A-Za-z0-9]\*\*\*@/g, ""))) bad.push("an unmasked email address is on the page");
if (/\b\d{3}-555-\d{4}\b/.test(blob)) bad.push("a phone number is on the page");
// Only omit a numeric group total after recomputing it from invoice balances.
// Untrusted strings and unrelated long numbers still pass through the masking check.
const groups = {drafts:"AWAITING_APPROVAL",holds:"HELD",escalations:"ESCALATED",skipped:"SKIPPED"};
const scan = JSON.parse(blob);
for (const [name, state] of [...Object.entries(groups), ["overdue", null]]) {
  const total = scan.facts.totals[name];
  const sum = scan.v2.items.filter(i => state ? i.state === state : i.state !== "SKIPPED")
                          .reduce((n, i) => n + i.amount_cents, 0);
  if (Number.isSafeInteger(sum) && total.cents === sum) delete total.cents;
  else bad.push(name + " cents disagree with invoice balances");
}
if (/(?<![.\d])\d{8,}(?![.\d])/.test(JSON.stringify(scan))) bad.push("a long number (account-like) is on the page");
for (const n of ["Dana", "Priya", "Theo", "Lena", "Omar", "Jules", "Gail", "Rui", "Ines", "Marcus", "Ortiz", "Raman"]) if (blob.includes(n)) bad.push(`contact name ${n} is on the page`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("page data ok:", D.v2.items.length, "invoices,", Object.keys(D.evals.gates).length, "gates");
