/* Math Duel problems: Intro to Business Unit Review Study Guide (Marketing and Accounting math).
   Every problem is built from random numbers, and the answer and the worked steps come from the same numbers,
   so they can never disagree. Same interface as the Finance site's Vault generator (window.VAULT),
   so the Duel engine can use it as is. Works in Node (module.exports) for testing. */
(function (root) {
  "use strict";
  const r2 = n => Math.round(n * 100) / 100;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const num = (n, d) => { const v = Math.abs(n); const dd = d != null ? d : (Number.isInteger(r2(v)) ? 0 : 2); return (n < 0 ? "−" : "") + v.toLocaleString("en-US", { minimumFractionDigits: dd, maximumFractionDigits: dd }); };
  const $ = (n, d) => (n < 0 ? "−$" : "$") + num(Math.abs(n), d);
  const SHOPS = ["Sole Revival", "Fresh Kicks Cleaning", "Chill Zone Snow Cones", "Lakeview Bike Repair", "Husky Coffee Cart", "Spin Cycle Laundry", "Pixel Phone Repair", "Paws & Suds Dog Wash", "Crust Pizza Kitchen", "Lane Six Bowling"];
  const CH = ["on Instagram", "on TikTok", "on YouTube", "on Snapchat", "on a billboard", "on the radio", "on streaming TV"];

  const T = {};
  // ---------------- Marketing
  T.cpm = r => { const cpm = pick(r, [4, 5, 6, 8, 10, 12, 15, 20]), k = pick(r, [100, 150, 200, 250, 300, 400, 500, 600]), cost = cpm * k, imp = k * 1000, ch = pick(r, CH);
    return { story: `An ad ${ch} costs ${$(cost)} and gets ${num(imp)} impressions.`, q: "What is the CPM (cost per 1,000 impressions)?", pre: "$", ans: cpm, steps: [`CPM = Cost ÷ Impressions × 1,000`, `${$(cost)} ÷ ${num(imp)} × 1,000 = ${$(cpm, 2)}`] }; };
  T.cpc = r => { const cpc = pick(r, [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]), clicks = pick(r, [800, 1000, 1200, 1500, 2000, 2400, 3000]), cost = r2(cpc * clicks), ch = pick(r, CH.slice(0, 4));
    return { story: `A campaign ${ch} cost ${$(cost)} and got ${num(clicks)} clicks.`, q: "What is the cost per click?", pre: "$", ans: cpc, steps: [`Cost per click = Cost ÷ Clicks`, `${$(cost)} ÷ ${num(clicks)} = ${$(cpc, 2)}`] }; };
  T.cps = r => { const cps = pick(r, [20, 25, 30, 40, 50, 60, 75, 100]), sales = pick(r, [30, 40, 50, 60, 80, 100, 120]), cost = cps * sales, ch = pick(r, CH);
    return { story: `Sole Revival spent ${$(cost)} on ads ${ch} for the Fresh Kit and made ${sales} sales.`, q: "What was the cost per sale?", pre: "$", ans: cps, steps: [`Cost per sale = Cost ÷ Sales`, `${$(cost)} ÷ ${sales} = ${$(cps)}`, `Lower cost per sale = the ad that worked better.`] }; };
  T.imps = r => { const cpm = pick(r, [5, 8, 10, 12, 20, 25]), budget = cpm * pick(r, [100, 200, 250, 300, 400]), ans = budget / cpm * 1000;
    return { story: `A channel charges a ${$(cpm)} CPM. You have ${$(budget)} to spend.`, q: "How many impressions will you get?", suf: "impressions", ans, steps: [`CPM = Cost ÷ Impressions × 1,000, so Impressions = Cost ÷ CPM × 1,000`, `${$(budget)} ÷ ${$(cpm)} × 1,000 = ${num(ans)}`] }; };

  // ---------------- Financial accounting
  const EXP = ["Wages", "Rent", "Supplies", "Advertising", "Utilities", "Insurance"];
  T.ni = r => { const co = pick(r, SHOPS), n = pick(r, [3, 4]), ex = EXP.slice().sort(() => r() - .5).slice(0, n).map(e => [e, 100 * pick(r, [5, 8, 12, 15, 18, 20, 25, 30, 40, 60])]), tot = ex.reduce((s, e) => s + e[1], 0), rev = tot + 100 * pick(r, [-20, -10, 15, 20, 30, 45, 60, 80]), ans = rev - tot;
    return { story: `${co} had revenue of ${$(rev)} this month. Expenses: ${ex.map(e => `${e[0]} ${$(e[1])}`).join(", ")}.`, q: "What is net income? (Enter a loss as a negative.)", pre: "$", ans, steps: [`Total expenses = ${ex.map(e => num(e[1])).join(" + ")} = ${$(tot)}`, `Net income = Revenue − Expenses = ${$(rev)} − ${$(tot)} = ${$(ans)}`] }; };
  T.endre = r => { const beg = 1000 * pick(r, [4, 6, 8, 10, 12, 15]), ni = 100 * pick(r, [25, 40, 55, 60, 75, 90]), div = 100 * pick(r, [5, 10, 15, 20]), ans = beg + ni - div, co = pick(r, SHOPS);
    return { story: `${co} started the month with ${$(beg)} in retained earnings, earned ${$(ni)} of net income, and paid ${$(div)} in dividends.`, q: "What are ending retained earnings?", pre: "$", ans, steps: [`Ending RE = Beginning RE + Net income − Dividends`, `${$(beg)} + ${$(ni)} − ${$(div)} = ${$(ans)}`] }; };
  T.eqn = r => { const L = 1000 * pick(r, [8, 12, 15, 20, 25, 30]), E = 1000 * pick(r, [10, 18, 22, 30, 35, 52]), A = L + E, miss = pick(r, ["A", "L", "E"]), co = pick(r, SHOPS);
    const show = { A: `assets of ${$(A)}`, L: `liabilities of ${$(L)}`, E: `owner's equity of ${$(E)}` };
    const ask = { A: "What are total assets?", L: "What are total liabilities?", E: "What is owner's equity?" }[miss];
    const given = ["A", "L", "E"].filter(x => x !== miss).map(x => show[x]).join(" and ");
    const ans = { A, L, E }[miss];
    const step = miss === "A" ? `${$(L)} + ${$(E)} = ${$(A)}` : miss === "L" ? `${$(A)} − ${$(E)} = ${$(L)}` : `${$(A)} − ${$(L)} = ${$(E)}`;
    return { story: `${co} has ${given}.`, q: ask, pre: "$", ans, steps: [`Assets = Liabilities + Owner's Equity`, step] }; };
  T.assets = r => { const co = pick(r, SHOPS), it = [["Cash", 1000 * pick(r, [4, 6, 9, 12])], ["Accounts receivable", 1000 * pick(r, [1, 2, 3, 5])], ["Supplies", 100 * pick(r, [5, 8, 10, 15])], ["Equipment", 1000 * pick(r, [12, 18, 21, 30])]], liab = 1000 * pick(r, [3, 4, 6]), ans = it.reduce((s, x) => s + x[1], 0);
    return { story: `${co}'s accounts: ${it.map(x => `${x[0]} ${$(x[1])}`).join(", ")}, Accounts payable ${$(liab)}.`, q: "What are total assets?", pre: "$", ans, steps: [`Assets = what the business owns. Accounts payable is a liability, so leave it out.`, `${it.map(x => num(x[1])).join(" + ")} = ${$(ans)}`] }; };

  // ---------------- Managerial accounting
  const UNIT = [["pair", "pairs", "Sole Revival restores sneakers"], ["cone", "cones", "Chill Zone sells snow cones"], ["wash", "washes", "Paws & Suds washes dogs"], ["repair", "repairs", "Pixel Phone Repair fixes screens"], ["pizza", "pizzas", "Crust Pizza Kitchen sells pizzas"], ["drink", "drinks", "Husky Coffee Cart sells lattes"]];
  const setup = r => { const u = pick(r, UNIT), vc = pick(r, [2, 3, 4, 6, 8, 12, 18, 24]), cm = pick(r, [3, 4, 5, 6, 8, 9, 10, 12, 15, 20, 25, 36]), price = vc + cm, fixed = 100 * pick(r, [12, 15, 18, 24, 30, 36, 45, 54, 60]); return { u, vc, cm, price, fixed }; };
  const intro = s => `${s.u[2]} for ${$(s.price)} each. Variable cost is ${$(s.vc)} per ${s.u[0]}.`;
  T.cm = r => { const s = setup(r);
    return { story: intro(s), q: `What is the contribution margin per ${s.u[0]}?`, pre: "$", ans: s.cm, steps: [`CM = Price − Variable cost per unit`, `${$(s.price)} − ${$(s.vc)} = ${$(s.cm)}`] }; };
  T.be = r => { const s = setup(r), ans = Math.ceil(s.fixed / s.cm), exact = s.fixed / s.cm;
    return { story: `${intro(s)} Fixed costs are ${$(s.fixed)} a month.`, q: `How many ${s.u[1]} to break even?`, suf: s.u[1], ans, steps: [`CM = ${$(s.price)} − ${$(s.vc)} = ${$(s.cm)}`, `Break-even = Fixed costs ÷ CM = ${$(s.fixed)} ÷ ${$(s.cm)} = ${num(exact, Number.isInteger(exact) ? 0 : 2)}`, ...(Number.isInteger(exact) ? [] : [`Round UP: ${num(ans)} ${s.u[1]}`])] }; };
  T.bed = r => { let s; do { s = setup(r) } while (s.fixed % s.cm); const units = s.fixed / s.cm, ans = units * s.price;
    return { story: `${intro(s)} Fixed costs are ${$(s.fixed)} a month.`, q: "What is break-even in SALES DOLLARS?", pre: "$", ans, steps: [`CM = ${$(s.price)} − ${$(s.vc)} = ${$(s.cm)}`, `Break-even units = ${$(s.fixed)} ÷ ${$(s.cm)} = ${num(units)}`, `Break-even dollars = ${num(units)} × ${$(s.price)} = ${$(ans)}`] }; };
  T.tp = r => { const s = setup(r), tgt = 100 * pick(r, [6, 9, 12, 18, 24, 30, 36]), exact = (s.fixed + tgt) / s.cm, ans = Math.ceil(exact);
    return { story: `${intro(s)} Fixed costs are ${$(s.fixed)} a month. The owner wants a ${$(tgt)} profit.`, q: `How many ${s.u[1]} must it sell?`, suf: s.u[1], ans, steps: [`CM = ${$(s.price)} − ${$(s.vc)} = ${$(s.cm)}`, `Units = (Fixed + Target profit) ÷ CM = (${$(s.fixed)} + ${$(tgt)}) ÷ ${$(s.cm)} = ${num(exact, Number.isInteger(exact) ? 0 : 2)}`, ...(Number.isInteger(exact) ? [] : [`Round UP: ${num(ans)}`])] }; };
  T.profit = r => { const s = setup(r), be = Math.ceil(s.fixed / s.cm), units = Math.max(10, Math.round(be * pick(r, [0.8, 1.2, 1.5, 2]) / 10) * 10), ans = units * s.cm - s.fixed;
    return { story: `${intro(s)} Fixed costs are ${$(s.fixed)} a month. It sells ${num(units)} ${s.u[1]}.`, q: "What is the profit? (Enter a loss as a negative.)", pre: "$", ans, steps: [`CM = ${$(s.price)} − ${$(s.vc)} = ${$(s.cm)}`, `Profit = CM × Units − Fixed = ${$(s.cm)} × ${num(units)} − ${$(s.fixed)}`, `= ${$(units * s.cm)} − ${$(s.fixed)} = ${$(ans)}`] }; };
  T.newbe = r => { const s = setup(r), up = pick(r, [2, 3, 4, 5, 6, 9]), np = s.price + up, ncm = s.cm + up, exact = s.fixed / ncm, ans = Math.ceil(exact);
    return { story: `${intro(s)} Fixed costs are ${$(s.fixed)} a month. The owner raises the price to ${$(np)}.`, q: `What is the NEW break-even point, in ${s.u[1]}?`, suf: s.u[1], ans, steps: [`New CM = ${$(np)} − ${$(s.vc)} = ${$(ncm)}`, `Break-even = ${$(s.fixed)} ÷ ${$(ncm)} = ${num(exact, Number.isInteger(exact) ? 0 : 2)}`, ...(Number.isInteger(exact) ? [] : [`Round UP: ${num(ans)}`]), `A higher price means fewer ${s.u[1]} to break even.`] }; };

  // "unit" is just a group number; "topic" is what students see
  const VAULTS = [
    { id: "v1", unit: 1, name: "Marketing Math", topic: "Marketing", types: ["cpm", "cpc", "cps", "imps"],
      formulas: { cpm: "CPM = Cost ÷ Impressions × 1,000", cpc: "Cost per click = Cost ÷ Clicks", cps: "Cost per sale = Cost ÷ Sales", imps: "Impressions = Cost ÷ CPM × 1,000" } },
    { id: "v2", unit: 2, name: "Financial Statements", topic: "Financial Accounting", types: ["ni", "endre", "eqn", "assets"],
      formulas: { ni: "Net income = Revenue − Expenses", endre: "Ending RE = Beginning RE + Net income − Dividends", eqn: "Assets = Liabilities + Owner's Equity", assets: "Total assets = everything the business owns" } },
    { id: "v3", unit: 3, name: "Break-Even", topic: "Managerial Accounting", types: ["cm", "be", "bed", "tp", "profit", "newbe"],
      formulas: { cm: "CM = Price − Variable cost per unit", be: "Break-even units = Fixed costs ÷ CM (round up)", bed: "Break-even dollars = Break-even units × Price", tp: "Units = (Fixed costs + Target profit) ÷ CM (round up)", profit: "Profit = CM × Units − Fixed costs", newbe: "New break-even = Fixed costs ÷ new CM" } }
  ];
  const NAMES = { cpm: "CPM", cpc: "Cost per click", cps: "Cost per sale", imps: "Impressions from a budget", ni: "Net income", endre: "Ending retained earnings", eqn: "Accounting equation", assets: "Total assets",
    cm: "Contribution margin", be: "Break-even units", bed: "Break-even dollars", tp: "Target profit units", profit: "Profit at a sales level", newbe: "New break-even after a price change" };

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function make(type, r) { const vault = VAULTS.find(v => v.types.includes(type)); const q = T[type](r); return { type, name: NAMES[type], formula: vault.formulas[type], ...q }; }
  function vaultSet(vault, count, r) { const ts = vault.types.slice(); for (let i = ts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ts[i], ts[j]] = [ts[j], ts[i]]; } return ts.slice(0, count).map(t => make(t, r)); }
  function parse(s) { if (s == null) return NaN; let t = String(s).trim().replace(/[−–—]/g, "-").replace(/[$,%\s]/g, "").replace(/(impressions?|pairs?|cones?|washes|wash|repairs?|pizzas?|drinks?|units?)$/i, "");
    if (/^\(.*\)$/.test(t)) t = "-" + t.slice(1, -1); if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN; return parseFloat(t); }
  function check(q, input) { const v = parse(input); if (isNaN(v)) return null; const tol = 0.011; /* every answer is exact to the cent */ return Math.abs(v - q.ans) <= tol; }
  function show(q) { const d = (q.pre === "$" && !Number.isInteger(r2(q.ans))) ? 2 : undefined; return (q.pre === "$" ? $(q.ans, d) : num(q.ans, Number.isInteger(r2(q.ans)) ? 0 : 2)) + (q.suf ? " " + q.suf : ""); }
  const api = { T, VAULTS, NAMES, rng, make, vaultSet, parse, check, show };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VAULT = api;
})(typeof window !== "undefined" ? window : globalThis);
