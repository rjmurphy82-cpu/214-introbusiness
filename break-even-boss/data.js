/* Break-Even Boss: harder managerial accounting game. Same concepts as Price Point, more decisions, messier numbers.
   Separate from Price Point (that game is unchanged).

   WHAT'S HARDER
   - Costs come the way real bills do: per week (x 4 for a month), per dozen (÷ 12 per unit), a card fee that is a
     percent of the price, and one cost that was paid last year and is NOT a monthly cost at all.
   - Three decisions every round: price, a cost plan (Round 1 has none), and whether to pay for marketing.
     Round 3 adds capacity: one course can only serve so many players.
   - Actual customers can land anywhere in the research range: middle (Round 1), low end (Round 2), high end (Round 3).
     The forecast hints which way. Groups that leave a cushion above break-even survive the surprise.

   THE MATH (everything is computed from the cost list; nothing is typed by hand)
     Monthly fixed = monthly fixed costs + weekly costs x 4 (+ the plan's fixed cost) (+ marketing)
     Variable per unit = per-unit costs + per-dozen costs ÷ 12 + percent fees x price
     Contribution margin = price - variable per unit
     Break-even = fixed ÷ contribution margin, round UP
     Customers = research actual at that price x (1 + marketing lift), capped by capacity
     Profit = contribution margin x customers served - fixed */
"use strict";
window.BB = (function () {
  const BONUS = [200, 100, 50];
  const QBONUS = 150;
  const up = x => Math.ceil(x - 1e-9);
  const r2 = x => Math.round(x * 100) / 100;
  // k: v variable, f fixed, x not a monthly cost. per: "month" | "week" | unit | "dozen" | "pct". opt: plan id. mk: marketing.
  const ROUNDS = [
    { id: "juice", name: "Squeeze Juice Bar", icon: "🥤", unit: "bottle", units: "bottles", label: "Round 1",
      what: "A cold-pressed juice kiosk in the mall food court.",
      news: "A normal month. Mall traffic is steady. Research says Instagram ads bring in about 15% more customers.",
      costs: [
        { n: "Kiosk rent", amt: 1800, per: "month", k: "f" }, { n: "Juicer lease", amt: 150, per: "week", k: "f" },
        { n: "Manager salary", amt: 2600, per: "month", k: "f" }, { n: "Fruit and vegetables", amt: 2.10, per: "unit", k: "v" },
        { n: "Bottles and labels", amt: 9, per: "dozen", k: "v" }, { n: "Card processing fee", amt: 3, per: "pct", k: "v" },
        { n: "Grand-opening sign (paid last year)", amt: 1200, per: "once", k: "x" },
        { n: "Instagram ads (optional)", amt: 900, per: "month", k: "f", mk: true } ],
      options: null, mkt: { name: "Instagram ads", cost: 900, lift: 0.15 }, cap: null,
      prices: [7, 8, 9, 10],
      research: { 7: [1350, 1650], 8: [1180, 1460], 9: [1020, 1280], 10: [760, 960] },
      actual: { 7: 1500, 8: 1320, 9: 1150, 10: 860 },
      steps: { costs: [["tfc", "Monthly fixed costs (no ads)", "$"], ["vc9", "Variable cost per bottle at $9", "$"], ["cm9", "Contribution margin at $9", "$"]],
               be: [["be9", "Break-even bottles at $9, no ads", "#"], ["be9m", "Break-even bottles at $9 WITH ads", "#"]],
               target: [["tp9", "Bottles needed to earn $2,500 profit at $9, no ads", "#"]] },
      q: { q: "The juice bar spends $900 on ads that bring in 173 more bottles at a $5.88 contribution margin. Were the ads worth it?", o: ["Yes, barely: 173 × $5.88 = $1,017, which beats $900", "No: ads never pay off", "Yes: any ad that brings customers is worth it", "Can't tell without the rent"], a: 0,
           why: "Marketing is a fixed cost. It only pays when the extra customers × contribution margin is more than what the ads cost." } },
    { id: "nails", name: "Polished Nail Studio", icon: "💅", unit: "manicure", units: "manicures", label: "Round 2",
      what: "A four-chair nail studio. The owner must decide how to pay her two nail techs.",
      news: "Warning: a big new salon is opening across the street this month with grand-opening deals. Nobody knows how many customers it will steal. Research is a wide range.",
      costs: [
        { n: "Studio rent", amt: 2200, per: "month", k: "f" }, { n: "Utilities", amt: 90, per: "week", k: "f" },
        { n: "Booking software", amt: 140, per: "month", k: "f" }, { n: "Insurance", amt: 300, per: "month", k: "f" },
        { n: "Polish and supplies", amt: 4, per: "unit", k: "v" }, { n: "Towels", amt: 6, per: "dozen", k: "v" },
        { n: "Card processing fee", amt: 3, per: "pct", k: "v" }, { n: "Nail dryer stations (bought last year)", amt: 2400, per: "once", k: "x" },
        { n: "Option A: two techs on salary", amt: 5200, per: "month", k: "f", opt: "A" },
        { n: "Option B: techs paid commission", amt: 40, per: "pct", k: "v", opt: "B" },
        { n: "Social media promo (optional)", amt: 900, per: "month", k: "f", mk: true } ],
      options: [{ id: "A", name: "Option A: Salary", desc: "The two techs earn $5,200 a month total, busy or not. A fixed cost." },
                { id: "B", name: "Option B: Commission", desc: "The techs earn 40% of every manicure's price. A variable cost." }],
      mkt: { name: "Social media promo", cost: 900, lift: 0.15 }, cap: null,
      prices: [30, 35, 40],
      research: { 30: [340, 700], 35: [290, 600], 40: [220, 470] },
      actual: { 30: 360, 35: 300, 40: 230 },
      steps: { costs: [["tfcA", "Monthly fixed costs, Option A (no promo)", "$"], ["tfcB", "Monthly fixed costs, Option B (no promo)", "$"], ["cmA35", "Contribution margin at $35, Option A", "$"], ["cmB35", "Contribution margin at $35, Option B", "$"]],
               be: [["beA35", "Break-even manicures at $35, Option A", "#"], ["beB35", "Break-even manicures at $35, Option B", "#"]],
               target: [["xover", "At $35, how many manicures before Option A earns MORE than Option B?", "#"]] },
      q: { q: "With a new salon stealing an unknown number of customers, why is commission (Option B) the safer plan?", o: ["Pay shrinks automatically when sales shrink", "Commission is always cheaper", "It raises the contribution margin", "It has a higher break-even point"], a: 0,
           why: "Commission is a variable cost: a slow month means smaller paychecks, not a loss. The $5,200 salary is owed no matter what." } },
    { id: "golf", name: "Glow Mini Golf", icon: "⛳", unit: "player", units: "players", label: "Round 3",
      what: "Indoor blacklight mini golf. One 9-hole course can only fit 600 players a month.",
      news: "Forecast: winter break plus a viral TikTok of the course. Expect a packed month, near the top of the research range.",
      costs: [
        { n: "Building lease", amt: 3000, per: "month", k: "f" }, { n: "Staff wages", amt: 2200, per: "month", k: "f" },
        { n: "Utilities", amt: 100, per: "week", k: "f" }, { n: "Course depreciation", amt: 400, per: "month", k: "f" },
        { n: "Glow balls and scorecards", amt: 6, per: "dozen", k: "v" }, { n: "Card processing fee", amt: 3, per: "pct", k: "v" },
        { n: "Neon paint for the build-out (paid last year)", amt: 3000, per: "once", k: "x" },
        { n: "Option B: open a second 9-hole course", amt: 2500, per: "month", k: "f", opt: "B" },
        { n: "Ads (optional)", amt: 700, per: "month", k: "f", mk: true } ],
      options: [{ id: "A", name: "Option A: One course", desc: "Keep one course. It can serve at most 600 players a month.", cap: 600 },
                { id: "B", name: "Option B: Add a second course", desc: "$2,500 more a month in fixed costs. Room for 1,200 players.", cap: 1200 }],
      mkt: { name: "Ads", cost: 700, lift: 0.2 }, cap: true,
      prices: [12, 15, 18],
      research: { 12: [700, 950], 15: [600, 820], 18: [480, 650] },
      actual: { 12: 900, 15: 780, 18: 620 },
      steps: { costs: [["tfcA", "Monthly fixed costs, one course (no ads)", "$"], ["tfcB", "Monthly fixed costs, two courses (no ads)", "$"], ["cm15", "Contribution margin at $15", "$"], ["cm18", "Contribution margin at $18", "$"]],
               be: [["beA18", "Break-even players at $18, one course", "#"], ["beB15", "Break-even players at $15, two courses", "#"]],
               target: [["maxA18", "Profit at $18 with one course if it's completely full (600 players)", "$"]] },
      q: { q: "Glow Mini Golf's one course is already full at 600 players. What does buying ads do?", o: ["Adds $700 of cost and zero extra players", "Doubles the profit", "Lowers the break-even point", "Brings in 20% more players"], a: 0,
           why: "When you're at capacity, more demand can't turn into more sales. Raise the price or add capacity instead." } }
  ];

  // ---------- the math ----------
  const optOf = (R, o) => R.options ? R.options.find(x => x.id === o) : null;
  const monthly = c => c.per === "week" ? c.amt * 4 : c.amt;
  const inPlan = (c, o, mk) => (!c.opt || c.opt === o) && (!c.mk || mk);
  const fixed = (R, o, mk) => R.costs.filter(c => c.k === "f" && inPlan(c, o, mk)).reduce((s, c) => s + monthly(c), 0);
  const varU = (R, o, p) => r2(R.costs.filter(c => c.k === "v" && inPlan(c, o, false)).reduce((s, c) => s + (c.per === "dozen" ? c.amt / 12 : c.per === "pct" ? c.amt / 100 * p : c.amt), 0));
  const cm = (R, o, p) => r2(p - varU(R, o, p));
  const be = (R, o, mk, p) => up(fixed(R, o, mk) / cm(R, o, p));
  const capOf = (R, o) => { const x = optOf(R, o); return x && x.cap ? x.cap : Infinity; };
  const demand = (R, mk, p) => Math.round(R.actual[p] * (1 + (mk ? R.mkt.lift : 0)));
  const served = (R, o, mk, p) => Math.min(demand(R, mk, p), capOf(R, o));
  const profit = (R, o, mk, p) => Math.round(cm(R, o, p) * served(R, o, mk, p) - fixed(R, o, mk));
  const optsOf = R => R.options ? R.options.map(o => o.id) : [null];

  const ANS = [
    (() => { const R = ROUNDS[0]; return { tfc: fixed(R, null, false), vc9: varU(R, null, 9), cm9: cm(R, null, 9), be9: be(R, null, false, 9), be9m: be(R, null, true, 9), tp9: up((fixed(R, null, false) + 2500) / cm(R, null, 9)) }; })(),
    (() => { const R = ROUNDS[1]; const a = cm(R, "A", 35), b = cm(R, "B", 35), fa = fixed(R, "A", false), fb = fixed(R, "B", false);
      return { tfcA: fa, tfcB: fb, cmA35: a, cmB35: b, beA35: be(R, "A", false, 35), beB35: be(R, "B", false, 35), xover: Math.floor((fa - fb) / (a - b)) + 1 }; })(),
    (() => { const R = ROUNDS[2]; return { tfcA: fixed(R, "A", false), tfcB: fixed(R, "B", false), cm15: cm(R, "A", 15), cm18: cm(R, "A", 18), beA18: be(R, "A", false, 18), beB15: be(R, "B", false, 15), maxA18: Math.round(cm(R, "A", 18) * 600 - fixed(R, "A", false)) }; })()
  ];
  function grid(r) {
    const R = ROUNDS[r], out = [];
    optsOf(R).forEach(o => [false, true].forEach(mk => R.prices.forEach(p => out.push({ opt: o, mk, p, demand: demand(R, mk, p), sold: served(R, o, mk, p), be: be(R, o, mk, p), cm: cm(R, o, p), fixed: fixed(R, o, mk), profit: profit(R, o, mk, p) }))));
    return out.sort((a, b) => b.profit - a.profit);
  }

  const STEPS = ["sort", "costs", "be", "target"];
  const STEPNAME = { sort: "Variable, fixed, or neither?", costs: "Monthly costs and contribution margin", be: "Break-even point", target: "The big question" };
  function parse(v) {
    let s = String(v ?? "").trim(); if (!s) return null;
    const neg = /^\(.*\)$/.test(s) || /^-/.test(s.replace(/[$\s]/g, ""));
    s = s.replace(/[^0-9.]/g, ""); if (!s || s === ".") return null;
    const n = parseFloat(s); return isNaN(n) ? null : r2(neg ? -n : n);
  }
  function checkStep(r, step, vals) {
    const R = ROUNDS[r];
    if (step === "sort") { const wrong = R.costs.map((c, i) => i).filter(i => (vals || {})[i] !== R.costs[i].k); return { ok: !wrong.length, wrong: wrong.map(String) }; }
    const wrong = [], hints = {};
    R.steps[step].forEach(([k, , t]) => { const v = parse((vals || {})[k]), a = ANS[r][k];
      if (v == null || Math.abs(v - a) > 0.005) { wrong.push(k);
        if (v != null && t === "#" && v < a && a - v <= 1) hints[k] = "So close! Round UP. You can't sell part of one.";
        else if (v != null && step === "costs" && /tfc/.test(k)) hints[k] = "Weekly costs × 4 for a month. Leave out anything paid last year and anything optional.";
        else if (v != null && step === "costs") hints[k] = "Per dozen ÷ 12 per unit, and a % fee is a % of the price."; } });
    return { ok: !wrong.length, wrong, hints };
  }
  const bonusFor = (ok, checks, shown) => (ok && !shown && checks >= 1 && checks <= 3) ? BONUS[checks - 1] : 0;
  const fmt = n => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const costAmt = c => c.per === "pct" ? `${c.amt}% of the price` : fmt(c.amt);
  const costPer = c => ({ month: "per month", week: "per week", dozen: "per dozen", pct: "", once: "one time" })[c.per] ?? "per " + c.per;

  const STRONG = ["Name a number you calculated (break-even, contribution margin, fixed costs…)", "Compare it to the customers you expected, got, or could fit", "Say what you'd do the same or differently next time"];
  const LESSONS = [
    { big: "Marketing is a fixed cost: make it earn its keep",
      sub: "$9 was the best price. Ads cost $900 and brought in about 173 more bottles. At a $5.88 contribution margin that's $1,017, so ads added just $117. At $10 the ads LOST money: fewer extra bottles at a price fewer people would pay.",
      remember: "A cost only makes sense if what it brings in (extra units × contribution margin) is more than it costs.",
      prompt: "Did your group buy the ads? Use your contribution margin and the extra customers to explain whether it was worth it.",
      examples: ["We bought ads at $8. Break-even jumped from 1,019 to 1,202 bottles, and ads only added about 198 bottles × $4.91 = $972, so we made $72 more. At $9 the same math worked a little better.",
        "We skipped ads at $9. We figured 15% more of 1,150 is about 173 bottles, and 173 × $5.88 is only about $117 more than the $900 cost. It was close, so we kept our fixed costs lower."] },
    { big: "When the future is uncertain, variable costs protect you",
      sub: "The new salon stole customers, and demand landed at the bottom of the range. Commission (Option B) won at every price: at $35 it broke even at just 195 manicures. Salary needed 279, and at $40 it lost money. If the month had been normal (around 445 manicures at $35), salary would have won.",
      remember: "Fixed costs are a bet that you'll be busy. If the forecast is shaky, keep costs that shrink when sales shrink.",
      prompt: "Which pay plan did your group choose, and how did the new salon change the result? Use your break-even numbers.",
      examples: ["We picked salary because its contribution margin was $29.45 vs. $15.45. But only 300 customers came, and salary needs 372 manicures before it beats commission. Next time I'd look at the low end of the range first.",
        "We picked commission at $35. Break-even was only 195, so even the worst case of 290 customers made money. We made $1,635 while the salary groups made about $635."] },
    { big: "You can't sell what you can't fit",
      sub: "One course holds 600 players, and it filled up at every price. So ads were wasted on one course, and the right move was the highest price: $18 × 600 players = the best profit, $4,176. The second course only pays if you also bring in enough extra players to cover its $2,500.",
      remember: "When you're at capacity, raise the price or add capacity. More marketing can't create sales you can't serve.",
      prompt: "Give one tip to a business owner who is completely booked. Use a number from this round.",
      examples: ["If you're full, charge more. One course at $18 sold out at 600 players and made $4,176. Adding ads cost $700 and brought in zero extra players because there was no room.",
        "Before you add capacity, check the new break-even. The second course pushed fixed costs to $8,500, so it needed 605 players at $15 just to break even. Even with ads it made $3,951, still less than one full course at $18."] }
  ];

  const SLIDES = [
    { k: "Break-Even Boss", h: "Same ideas, harder calls", b: ["You know contribution margin, break-even, and target profit. Now the numbers get messier and the decisions get bigger.", "Every month: set a price, choose a cost plan, and decide whether marketing is worth it.", "And the market doesn't always do what the forecast says."] },
    { k: "Real bills", h: "Turn every cost into a monthly or per-unit number", grid: [["Per week", "× 4 for the month", "$150 a week = $600 a month"], ["Per dozen", "÷ 12 for one unit", "$9 a dozen = $0.75 each"], ["A % fee", "% of the price", "3% of $9 = $0.27"], ["Paid last year", "Not a monthly cost. Leave it out.", "Already spent. It doesn't change this month's decision."]] },
    { k: "Marketing", h: "Ads are a fixed cost", f: "Worth it if: extra units × contribution margin > ad cost", b: ["Ads raise break-even because they add fixed cost.", "They only pay if they bring in enough extra customers."] },
    { k: "Risk", h: "Leave yourself a cushion", b: ["Research gives a range, not a promise.", "Check your break-even against the LOW end of the range. If you still make money there, you're safe.", "Fixed costs = bigger reward when busy, bigger loss when slow."] },
    { k: "Capacity", h: "You can't sell what you can't fit", b: ["If a business is full, more customers don't help.", "When you're full: raise the price, or pay for more capacity.", "More capacity is more fixed cost. Check the new break-even."] },
    { k: "The game", h: "Break-Even Boss: three businesses, three months", b: ["Round 1: Squeeze Juice Bar. Round 2: Polished Nail Studio. Round 3: Glow Mini Golf.", "1. Build: sort the costs (variable, fixed, or not a monthly cost) and run the numbers. Right on the first check earns the most.", "2. Decide: price, cost plan, and marketing.", "3. Market day: see how many customers came, then reflect. New groups after Round 1 and Round 2."] }
  ];

  return { BONUS, QBONUS, ROUNDS, ANS, STEPS, STEPNAME, fixed, varU, cm, be, demand, served, profit, grid, optsOf, capOf, parse, checkStep, bonusFor, fmt, costAmt, costPer, STRONG, LESSONS, SLIDES };
})();
