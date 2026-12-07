/* Price Point: Intro to Managerial Accounting. All of the game's content and math lives here.

   THE MODEL
   Three rounds, one business per round. Every group runs the same business for one month and makes its own call.
     Round 1  Lube Lane Oil Change   price only            (raising the price lowers break-even, but customers walk)
     Round 2  Boba Bloom Tea Bar     staff: salary vs. per-drink pay, plus price   (busy month: fixed costs pay off)
     Round 3  Thread Heads Tees      printer lease vs. outsourcing, plus price      (slow month: keep fixed costs low)
   Contribution margin = price - variable cost per unit
   Break-even units    = total fixed costs / contribution margin       (always round UP: you can't sell part of a unit)
   Target-profit units = (fixed costs + target profit) / contribution margin   (round UP)
   Profit              = contribution margin x units sold - fixed costs
   Customers at each price are set ahead of time and sit in the middle of the market-research range the
   students see, so groups that compare break-even to expected customers choose well.

   CASH (everyone in the group gets it; score = total profit + bonuses; everyone starts at $0)
     Build steps (sort, costs, break-even, target profit): right on the 1st check $200, 2nd $100, 3rd $50, answer shown $0
     Manager's question: $150
     The month's profit (or loss) from the group's decision */
"use strict";
window.PP = (function () {
  const BONUS = [200, 100, 50];
  const QBONUS = 150;
  const up = x => Math.ceil(x - 1e-9);
  const r2 = x => Math.round(x * 100) / 100;

  const ROUNDS = [
    { id: "lube", name: "Lube Lane Oil Change", icon: "🛢️", unit: "oil change", units: "oil changes", label: "Round 1",
      what: "A quick oil change shop on Rand Road. One bay, one technician, one manager.",
      news: "Lube Lane charges $35 now and the owner is thinking about $40. Market research below shows how many oil changes she can expect each month at each price.",
      costs: [
        { n: "Building lease", amt: 7000, per: "month", k: "f" }, { n: "Motor oil", amt: 10, per: "oil change", k: "v" },
        { n: "Property insurance", amt: 800, per: "month", k: "f" }, { n: "Oil filter and shop supplies", amt: 6, per: "oil change", k: "v" },
        { n: "Electricity", amt: 1800, per: "month", k: "f" }, { n: "Technician salary", amt: 4200, per: "month", k: "f" },
        { n: "Manager salary", amt: 5200, per: "month", k: "f" }, { n: "Internet and phone", amt: 500, per: "month", k: "f" },
        { n: "Equipment depreciation", amt: 2500, per: "month", k: "f" } ],
      options: null,
      prices: [30, 35, 40, 45],
      research: { 30: [1350, 1550], 35: [1150, 1350], 40: [950, 1150], 45: [650, 850] },
      demand: { 30: 1450, 35: 1250, 40: 1050, 45: 760 },
      steps: { costs: [["tfc", "Total fixed costs per month"], ["vcu", "Variable cost per oil change"], ["cm35", "Contribution margin at $35"], ["cm40", "Contribution margin at $40"]],
               be: [["be35", "Break-even oil changes at $35"], ["be40", "Break-even oil changes at $40"]],
               target: [["tp40", "Oil changes needed to earn $3,000 profit at $40"]] },
      q: { q: "Lube Lane raises its price from $35 to $40. What happens to its break-even point?", o: ["It goes down", "It goes up", "It stays the same", "It turns into a loss"], a: 0,
           why: "A higher price means a bigger contribution margin per oil change, so fewer oil changes cover the fixed costs." } },
    { id: "boba", name: "Boba Bloom Tea Bar", icon: "🧋", unit: "drink", units: "drinks", label: "Round 2",
      what: "A bubble tea bar downtown. The owner has to decide how to pay her staff.",
      news: "Forecast: heat wave and the downtown summer festival right outside. The busiest month of the year.",
      costs: [
        { n: "Rent", amt: 3000, per: "month", k: "f" }, { n: "Tea, milk, and tapioca", amt: 1.5, per: "drink", k: "v" },
        { n: "Utilities", amt: 600, per: "month", k: "f" }, { n: "Cup, lid, and straw", amt: 0.5, per: "drink", k: "v" },
        { n: "Sealing machine lease", amt: 900, per: "month", k: "f" }, { n: "Insurance", amt: 300, per: "month", k: "f" },
        { n: "Option A: staff on salary", amt: 4200, per: "month", k: "f", opt: "A" }, { n: "Option B: staff paid per drink made", amt: 1.25, per: "drink", k: "v", opt: "B" } ],
      options: [{ id: "A", name: "Option A: Salary", desc: "Staff earn $4,200 a month total, no matter how many drinks you sell. A fixed cost." },
                { id: "B", name: "Option B: Pay per drink", desc: "Staff earn $1.25 for every drink made. A variable cost." }],
      prices: [5, 6, 7],
      research: { 5: [3900, 4500], 6: [3300, 3900], 7: [2300, 2900] },
      demand: { 5: 4200, 6: 3600, 7: 2600 },
      steps: { costs: [["tfcA", "Total fixed costs, Option A"], ["tfcB", "Total fixed costs, Option B"], ["vcA", "Variable cost per drink, Option A"], ["vcB", "Variable cost per drink, Option B"]],
               be: [["beA6", "Break-even drinks at $6, Option A"], ["beB6", "Break-even drinks at $6, Option B"]],
               target: [["tpA6", "Drinks needed to earn $5,000 profit at $6, Option A"]] },
      q: { q: "If the month turned out SLOW instead of busy, which staffing option would be riskier?", o: ["Option A: salary (fixed)", "Option B: pay per drink (variable)", "They're equally risky", "Neither has any risk"], a: 0,
           why: "The $4,200 salary has to be paid even if nobody buys a drink. Per-drink pay shrinks when sales shrink." } },
    { id: "tees", name: "Thread Heads Custom Tees", icon: "👕", unit: "shirt", units: "shirts", label: "Round 3",
      what: "Custom T-shirts for teams and clubs. Print in-house with a leased printer, or send every order out.",
      news: "Forecast: a slow month. School just started, rain all week, and no big team orders lined up yet.",
      costs: [
        { n: "Rent", amt: 1500, per: "month", k: "f" }, { n: "Design software", amt: 300, per: "month", k: "f" }, { n: "Marketing", amt: 700, per: "month", k: "f" },
        { n: "Option A: printer lease", amt: 3500, per: "month", k: "f", opt: "A" }, { n: "Option A: blank shirt and ink", amt: 6, per: "shirt", k: "v", opt: "A" },
        { n: "Option B: outside printer (shirt included)", amt: 13, per: "shirt", k: "v", opt: "B" } ],
      options: [{ id: "A", name: "Option A: Lease a printer", desc: "$3,500 a month for the printer, then only $6 per shirt for the blank and ink." },
                { id: "B", name: "Option B: Outsource", desc: "No printer. An outside shop prints each shirt for $13, shirt included." }],
      prices: [20, 25, 30],
      research: { 20: [400, 560], 25: [300, 460], 30: [200, 320] },
      demand: { 20: 480, 25: 380, 30: 260 },
      steps: { costs: [["tfcA", "Total fixed costs, Option A"], ["tfcB", "Total fixed costs, Option B"], ["cmA25", "Contribution margin at $25, Option A"], ["cmB25", "Contribution margin at $25, Option B"]],
               be: [["beA25", "Break-even shirts at $25, Option A"], ["beB25", "Break-even shirts at $25, Option B"]],
               target: [["tpA25", "Shirts needed to earn $3,000 profit at $25, Option A"], ["tpB25", "Shirts needed to earn $3,000 profit at $25, Option B"]] },
      q: { q: "Why does leasing the printer RAISE Thread Heads' break-even point?", o: ["It adds $3,500 of fixed costs to cover", "It raises the price of each shirt", "It makes each shirt cost more to print", "It doesn't change break-even"], a: 0,
           why: "Break-even = fixed costs ÷ contribution margin. The lease adds fixed costs, so you need to sell more shirts before you make a dime." } }
  ];

  // ---------- the math ----------
  const fixed = (R, opt) => R.costs.filter(c => c.k === "f" && (!c.opt || c.opt === opt)).reduce((s, c) => s + c.amt, 0);
  const varU = (R, opt) => r2(R.costs.filter(c => c.k === "v" && (!c.opt || c.opt === opt)).reduce((s, c) => s + c.amt, 0));
  const cm = (R, opt, p) => r2(p - varU(R, opt));
  const be = (R, opt, p) => up(fixed(R, opt) / cm(R, opt, p));
  const tp = (R, opt, p, target) => up((fixed(R, opt) + target) / cm(R, opt, p));
  const profit = (R, opt, p) => Math.round(cm(R, opt, p) * R.demand[p] - fixed(R, opt));
  const optsOf = R => R.options ? R.options.map(o => o.id) : [null];

  // answers for every field, from the math (never typed by hand)
  const ANS = [
    (() => { const R = ROUNDS[0]; return { tfc: fixed(R), vcu: varU(R), cm35: cm(R, null, 35), cm40: cm(R, null, 40), be35: be(R, null, 35), be40: be(R, null, 40), tp40: tp(R, null, 40, 3000) }; })(),
    (() => { const R = ROUNDS[1]; return { tfcA: fixed(R, "A"), tfcB: fixed(R, "B"), vcA: varU(R, "A"), vcB: varU(R, "B"), beA6: be(R, "A", 6), beB6: be(R, "B", 6), tpA6: tp(R, "A", 6, 5000) }; })(),
    (() => { const R = ROUNDS[2]; return { tfcA: fixed(R, "A"), tfcB: fixed(R, "B"), cmA25: cm(R, "A", 25), cmB25: cm(R, "B", 25), beA25: be(R, "A", 25), beB25: be(R, "B", 25), tpA25: tp(R, "A", 25, 3000), tpB25: tp(R, "B", 25, 3000) }; })()
  ];
  // every choice's result for the round, best first
  function grid(r) {
    const R = ROUNDS[r], out = [];
    optsOf(R).forEach(o => R.prices.forEach(p => out.push({ opt: o, p, cust: R.demand[p], be: be(R, o, p), cm: cm(R, o, p), fixed: fixed(R, o), profit: profit(R, o, p) })));
    return out.sort((a, b) => b.profit - a.profit);
  }

  const STEPS = ["sort", "costs", "be", "target"];
  const STEPNAME = { sort: "Fixed or variable?", costs: "Costs and contribution margin", be: "Break-even point", target: "Target profit" };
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
    R.steps[step].forEach(([k]) => { const v = parse((vals || {})[k]), a = ANS[r][k];
      if (v == null || Math.abs(v - a) > 0.005) { wrong.push(k); if (v != null && step !== "costs" && v < a && a - v <= 1) hints[k] = "So close! Always round UP. You can't sell part of one."; } });
    return { ok: !wrong.length, wrong, hints };
  }
  const bonusFor = (ok, checks, shown) => (ok && !shown && checks >= 1 && checks <= 3) ? BONUS[checks - 1] : 0;
  const fmt = n => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

  // ---------- teachable moment after each round ----------
  const STRONG = ["Name a number you calculated (break-even, contribution margin, fixed costs…)", "Compare it to how many customers you expected or got", "Say what you'd do the same or differently next time"];
  const LESSONS = [
    { big: "A higher price lowers break-even, but customers can walk away",
      sub: "At $40, Lube Lane only needed 917 oil changes to break even (1,158 at $35), and it still kept about 1,050 customers: $3,200 profit. At $45 break-even dropped even lower, but customers fell to 760, leaving just $40. At $30 it lost $1,700: it never got close to its break-even of 1,572.",
      remember: "Compare break-even to how many customers you'll really get. The gap between them is your profit cushion.",
      prompt: "Which price did your group pick, and why? Use your break-even number and the number of customers you expected.",
      examples: ["We picked $35 because 1,250 customers was way more than the 1,158 break-even, so it felt safe. But $40 only needed 917 and still got about 1,050 customers, so next time I'll compare the profit cushion at every price, not just one.",
        "We picked $40. Break-even was 917 oil changes and research said 950 to 1,150 customers, so even the low end beat break-even. We made $3,200. At $45 break-even was lower, but 760 customers barely covered it."] },
    { big: "Fixed costs pay off when you're busy",
      sub: "Salaried staff (Option A) cost $4,200 no matter what. But with salary, each drink only cost $2.00 to make instead of $3.25, so in a busy month Option A at $6 earned $5,400. Option B was safer (break-even 1,746 drinks vs. 2,250), but it earned less once sales were high.",
      remember: "High fixed costs mean more risk, but more reward when sales are high. Variable costs are safer when sales are uncertain.",
      prompt: "Which staffing option did your group choose? Would you choose the same one if the forecast had said a slow month? Explain with your numbers.",
      examples: ["We chose Option B because its break-even was only 1,746 drinks. That was safe, but with about 3,600 customers at $6, Option A's lower cost per drink would have made $300 more. In a slow month, I'd stick with B.",
        "We chose Option A at $6. The forecast said busiest month of the year, so 3,300 to 3,900 drinks was way over the 2,250 break-even, and every drink cost $1.25 less to make. If the forecast said slow, I'd switch to B."] },
    { big: "When sales are uncertain, keep fixed costs low",
      sub: "In a slow month the $3,500 printer lease pushed break-even to 316 shirts at $25, and only about 380 shirts sold. Outsourcing (Option B) broke even at just 209 and earned $2,060 at $25: the best choice. The lease only pays off when you sell a lot of shirts.",
      remember: "Before you add a fixed cost, ask: will I sell enough to cover it? Check your break-even against a slow-month forecast.",
      prompt: "Give one tip to a new business owner who is deciding between a fixed cost and a variable cost. Use a number from this game.",
      examples: ["Don't sign a lease until you know you can beat the new break-even. Thread Heads' printer lease raised break-even from 209 to 316 shirts, and in a slow month they only sold about 380, so outsourcing made more money.",
        "Look at the forecast before choosing. Boba Bloom's salary option made more in a busy month, but Thread Heads' printer lease lost to outsourcing in a slow month. Fixed costs are a bet that you'll be busy."] }
  ];

  // ---------- intro slides (projector) ----------
  const SLIDES = [
    { k: "Intro to Managerial Accounting", h: "Accounting for the people running the business", b: ["Financial accounting tells outsiders (banks, investors) what already happened.", "Managerial accounting helps managers decide what to do next: what to charge, how many to sell, what costs to take on.", "Today you're the managers. Every round you run a business for one month."] },
    { k: "The building blocks", h: "Two kinds of costs", grid: [["Variable costs", "Change with every unit you sell", "Oil per oil change, cups per drink, ingredients, shipping, per-sale commissions"], ["Fixed costs", "Stay the same every month, no matter how much you sell", "Rent, salaries, insurance, internet, equipment depreciation, leases"]] },
    { k: "Step 1", h: "Contribution margin", f: "Price − Variable cost per unit = Contribution margin", b: ["What each sale “contributes” toward paying the fixed costs.", "Example: a $35 oil change with $16 of oil and supplies contributes $19."] },
    { k: "Step 2", h: "Break-even point", f: "Fixed costs ÷ Contribution margin = Break-even units", b: ["How many you must sell to cover every cost. Zero profit, zero loss.", "Always round UP. You can't sell part of an oil change.", "Every unit past break-even is profit: one contribution margin each."] },
    { k: "Step 3", h: "Target profit", f: "(Fixed costs + Target profit) ÷ Contribution margin", b: ["How many you must sell to earn the profit you want.", "Round UP again."] },
    { k: "The decisions", h: "What managers actually decide", grid: [["Raise the price?", "Bigger contribution margin and a lower break-even, but some customers leave.", ""], ["Fixed or variable?", "Fixed costs are a bet that you'll be busy. Variable costs are safer when you're not sure.", ""], ["Compare", "Break-even vs. how many customers you expect. The gap is your cushion.", ""]] },
    { k: "The game", h: "Price Point: three businesses, three months", b: ["Round 1: Lube Lane Oil Change. Round 2: Boba Bloom Tea Bar. Round 3: Thread Heads Custom Tees.", "1. Build: sort the costs, then figure contribution margin, break-even, and target profit. Right on the first check earns the most.", "2. Decide: read the market research and make the call: price, and sometimes fixed vs. variable.", "3. Market day: see how many customers came and what you earned. Then reflect.", "New groups after Round 1 and Round 2. Your money is yours. It follows you."] }
  ];

  return { BONUS, QBONUS, ROUNDS, ANS, STEPS, STEPNAME, fixed, varU, cm, be, tp, profit, grid, optsOf, parse, checkStep, bonusFor, fmt, STRONG, LESSONS, SLIDES };
})();
