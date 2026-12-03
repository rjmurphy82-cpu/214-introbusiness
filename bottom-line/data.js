/* Bottom Line: Intro to Accounting. All of the game's content and math lives here.

   THE MODEL
   Four young companies, three years each. Each round is one year (Seed Round, Series A, Series B).
   For every company-year we store only the raw account balances. Everything else is computed:
     Net income        = revenue - expenses
     Ending RE         = beginning RE + net income - dividends   (beginning RE = last year's ending RE)
     Cash              = the plug that makes Assets = Liabilities + Equity, so every balance sheet balances
   The market return for each company-year is set by hand so it follows what the statements show:
   profitable, growing, low-debt companies rise; companies that lose money, pay out more than they earn,
   or pile on debt fall. Groups that read the books well invest well.

   CASH BONUSES (added to every group member's portfolio before they invest)
     Sort the accounts, Income Statement, Retained Earnings Statement, Balance Sheet:
       right on the 1st check $300, 2nd $200, 3rd $100, answer shown $0
     Analyst questions: $150 each, 2 per round
   Everyone starts with $10,000. Final score = portfolio value. */
"use strict";
window.BOOKS = (function () {
  const START = 10000;
  const BONUS = [300, 200, 100]; // by check number
  const QBONUS = 150;
  const ROUNDS = [
    { name: "Seed Round", year: "Year 1" },
    { name: "Series A", year: "Year 2" },
    { name: "Series B", year: "Year 3" }
  ];

  // account catalog: type decides where it goes. is = Income Statement, re = Retained Earnings Statement, bs = Balance Sheet
  const A = {
    sales: { n: "Sales Revenue", t: "rev" }, service: { n: "Service Revenue", t: "rev" },
    wages: { n: "Wages Expense", t: "exp" }, rent: { n: "Rent Expense", t: "exp" }, supx: { n: "Supplies Expense", t: "exp" },
    util: { n: "Utilities Expense", t: "exp" }, adv: { n: "Advertising Expense", t: "exp" }, int: { n: "Interest Expense", t: "exp" },
    soft: { n: "Software Expense", t: "exp" },
    div: { n: "Dividends", t: "div" }, bre: { n: "Retained Earnings (start of year)", t: "bre" },
    cash: { n: "Cash", t: "asset" }, ar: { n: "Accounts Receivable", t: "asset" }, sup: { n: "Supplies", t: "asset" }, equip: { n: "Equipment", t: "asset" },
    ap: { n: "Accounts Payable", t: "liab" }, np: { n: "Notes Payable", t: "liab" },
    cs: { n: "Common Stock", t: "eq" }
  };
  const HOME = { rev: "is", exp: "is", div: "re", bre: "re", asset: "bs", liab: "bs", eq: "bs" };
  const HOMENAME = { is: "Income Statement", re: "Retained Earnings Statement", bs: "Balance Sheet" };
  const ORDER = ["sales", "service", "wages", "supx", "rent", "soft", "util", "adv", "int", "bre", "div", "cash", "ar", "sup", "equip", "ap", "np", "cs"];

  const COMPANIES = [
    { id: "bean", name: "Bean Scene Coffee", what: "Coffee cart that grows into a café", color: "#9A6B00", icon: "☕", startRE: 10000,
      years: [
        { a: { sales: 84000, wages: 30000, rent: 12000, supx: 18000, util: 3600, adv: 2400, int: 400, div: 4000, ar: 1800, sup: 2400, equip: 26000, ap: 3200, np: 5000, cs: 20000 },
          news: "Two years in. The cart sells out most mornings and the owner is paying the bank loan down early.",
          ret: 0.09, why: "Solid profit, a small loan getting smaller, and dividends well under what it earned. Boring and good." },
        { a: { sales: 102000, wages: 36000, rent: 14400, supx: 21000, util: 4200, adv: 3000, int: 300, div: 6000, ar: 2200, sup: 2800, equip: 34000, ap: 3600, np: 3000, cs: 20000 },
          news: "Opened a second cart by the train station. Paid for the new espresso machine with cash, not a loan.",
          ret: 0.12, why: "Revenue up 21%, net income up 31%, and it paid for growth with its own cash. Retained earnings keep climbing." },
        { a: { sales: 110000, wages: 39000, rent: 14400, supx: 23000, util: 4400, adv: 3200, int: 100, div: 8000, ar: 2400, sup: 3000, equip: 33000, ap: 3800, np: 1000, cs: 20000 },
          news: "Steady year. Almost debt free. The owner says no new locations until next year.",
          ret: 0.07, why: "Still profitable and almost no debt, but growth slowed down. Investors paid a little more, not a lot more." }
      ] },
    { id: "paw", name: "PawPal", what: "App that books dog walkers", color: "#1F5FAD", icon: "🐾", startRE: 0,
      years: [
        { a: { service: 40000, wages: 32000, adv: 14000, rent: 6000, soft: 8000, div: 0, ar: 6000, equip: 8000, ap: 4000, np: 0, cs: 90000 },
          news: "Revenue doubled from $20,000 last year. Investors put in $90,000. The app spends big on ads to sign up walkers.",
          ret: -0.10, why: "A $20,000 net loss. Expenses are bigger than revenue, so the company is living on investor cash. Nervous investors sold." },
        { a: { service: 96000, wages: 58000, adv: 22000, rent: 8000, soft: 14000, div: 0, ar: 12000, equip: 10000, ap: 5000, np: 0, cs: 90000 },
          news: "Now in 6 suburbs. Revenue more than doubled again. Still no bank loans.",
          ret: 0.22, why: "Still a net loss, but it shrank from $20,000 to $6,000 while revenue more than doubled. Investors can see profit coming." },
        { a: { service: 180000, wages: 92000, adv: 24000, rent: 10000, soft: 18000, div: 0, ar: 20000, equip: 12000, ap: 7000, np: 0, cs: 90000 },
          news: "First full year in the black? The CEO says revenue almost doubled and ad spending barely went up.",
          ret: 0.40, why: "First profit ever: $36,000. Revenue grew way faster than expenses, and it still has no debt. The big winner." }
      ] },
    { id: "sole", name: "Sole Revival", what: "Maya's sneaker restoration shop", color: "#23763A", icon: "👟", startRE: 4000,
      years: [
        { a: { service: 62000, wages: 22000, rent: 9600, supx: 8400, util: 2400, adv: 3600, div: 2000, ar: 1000, sup: 3000, equip: 14000, ap: 2000, np: 4000, cs: 15000 },
          news: "Maya's shop has a waitlist. Customers post before-and-after pictures, so she spends very little on ads.",
          ret: 0.14, why: "A 26% profit margin, tiny debt, and Maya keeps most of the profit in the business." },
        { a: { service: 90000, wages: 32000, rent: 9600, supx: 12000, util: 2800, adv: 4600, int: 200, div: 3000, ar: 1500, sup: 4000, equip: 20000, ap: 2500, np: 2000, cs: 15000 },
          news: "Hired two restorers and added a cleaning kit she sells online. Still paying down the small loan.",
          ret: 0.18, why: "Net income jumped from $16,000 to $28,800 and the profit margin went up to 32%. Best year yet." },
        { a: { service: 114000, wages: 52000, rent: 26400, supx: 15000, util: 4800, adv: 9000, int: 4800, div: 6000, ar: 2000, sup: 6000, equip: 78000, ap: 6000, np: 60000, cs: 15000 },
          news: "Maya opened a second, much bigger shop downtown. She borrowed $60,000 to build it out.",
          ret: -0.10, why: "Revenue grew, but rent, wages, and interest on the new loan ate almost all of it. Net income fell to $2,000, and dividends were bigger than that." }
      ] },
    { id: "taco", name: "Turbo Tacos", what: "Food truck fleet", color: "#C1102F", icon: "🌮", startRE: 30000,
      years: [
        { a: { sales: 150000, wages: 58000, supx: 54000, rent: 12000, util: 6000, adv: 8000, int: 6000, div: 20000, ar: 2000, sup: 4000, equip: 90000, ap: 14000, np: 70000, cs: 10000 },
          news: "The biggest revenue of the four! Three trucks, all bought with a bank loan. The owners pay themselves big dividends.",
          ret: -0.08, why: "Huge revenue but only $6,000 of net income, a $70,000 loan, and $20,000 in dividends. It paid out more than it earned, so retained earnings fell." },
        { a: { sales: 158000, wages: 64000, supx: 62000, rent: 12000, util: 7000, adv: 9000, int: 8000, div: 12000, ar: 2000, sup: 4000, equip: 84000, ap: 18000, np: 80000, cs: 10000 },
          news: "Food costs went up. The owners borrowed another $10,000 to keep paying dividends.",
          ret: -0.22, why: "A net loss, more debt, and dividends anyway. Retained earnings hit $0. Bills it owes (accounts payable) keep growing." },
        { a: { sales: 146000, wages: 66000, supx: 60000, rent: 12000, util: 7000, adv: 6000, int: 9000, div: 6000, ar: 1000, sup: 3000, equip: 78000, ap: 22000, np: 82000, cs: 10000 },
          news: "One truck broke down for two months. Sales slipped. The bank wants to talk.",
          ret: -0.35, why: "A $14,000 loss, retained earnings below zero, and $104,000 owed against $94,000 in assets. Liabilities are bigger than assets. Investors ran." }
      ] }
  ];
  const byId = {}; COMPANIES.forEach(c => byId[c.id] = c);

  // ---------- the statements, computed ----------
  const CACHE = {};
  function books(cid, r) {
    const key = cid + r; if (CACHE[key]) return CACHE[key];
    const c = byId[cid], y = c.years[r], a = { ...y.a };
    a.bre = r === 0 ? c.startRE : books(cid, r - 1).endRE;
    const sum = t => Object.keys(a).filter(k => A[k] && A[k].t === t).reduce((s, k) => s + a[k], 0);
    const rev = sum("rev"), exp = sum("exp"), ni = rev - exp, div = a.div || 0, endRE = a.bre + ni - div;
    const liab = sum("liab"), cs = a.cs, eq = cs + endRE;
    const nonCash = sum("asset");
    a.cash = liab + eq - nonCash;
    const assets = nonCash + a.cash;
    const accts = ORDER.filter(k => k in a && (a[k] !== 0 || k === "bre" || k === "div")).filter(k => !(k === "np" && !a.np) && !(k === "div" && !a.div));
    const out = { cid, r, a, accts, rev, exp, ni, div, bre: a.bre, endRE, assets, liab, cs, eq, le: liab + eq, cash: a.cash,
      margin: rev ? ni / rev : 0, debtRatio: assets ? liab / assets : 0 };
    out.answers = {
      is: { rev, exp, ni },
      re: { bre: a.bre, ni, div, end: endRE },
      bs: { ta: assets, tl: liab, re: endRE, te: eq, tle: liab + eq }
    };
    CACHE[key] = out; return out;
  }

  // the fields students fill in on each statement
  const FIELDS = {
    is: [{ k: "rev", n: "Total Revenue" }, { k: "exp", n: "Total Expenses" }, { k: "ni", n: "Net Income (Net Loss)", total: true }],
    re: [{ k: "bre", n: "Retained Earnings, start of year" }, { k: "ni", n: "Add: Net Income (subtract a loss)" }, { k: "div", n: "Less: Dividends" }, { k: "end", n: "Retained Earnings, end of year", total: true }],
    bs: [{ k: "ta", n: "Total Assets", total: true }, { k: "tl", n: "Total Liabilities" }, { k: "re", n: "Retained Earnings (end of year)" }, { k: "te", n: "Total Stockholders' Equity" }, { k: "tle", n: "Total Liabilities + Equity", total: true }]
  };
  const STEPS = ["sort", "is", "re", "bs"];
  const STEPNAME = { sort: "Sort the accounts", is: "Income Statement", re: "Retained Earnings", bs: "Balance Sheet" };

  // "$(20,000)", "-20,000", "20000" all parse
  function parse(v) {
    let s = String(v ?? "").trim(); if (!s) return null;
    const neg = /^\(.*\)$/.test(s) || /^-/.test(s.replace(/[$\s]/g, ""));
    s = s.replace(/[^0-9.]/g, ""); if (!s) return null;
    const n = Math.round(parseFloat(s)); return isNaN(n) ? null : (neg ? -n : n);
  }
  function checkStatement(cid, r, st, vals) {
    const ans = books(cid, r).answers[st], wrong = [], hints = {};
    FIELDS[st].forEach(f => {
      const v = parse((vals || {})[f.k]);
      if (v !== ans[f.k]) { wrong.push(f.k); if (v != null && v === -ans[f.k] && ans[f.k] < 0) hints[f.k] = "Losses are negative. Put a minus sign in front."; }
    });
    return { ok: !wrong.length, wrong, hints };
  }
  function checkSort(cid, r, sort) {
    const b = books(cid, r), wrong = b.accts.filter(k => (sort || {})[k] !== HOME[A[k].t]);
    return { ok: !wrong.length, wrong };
  }
  const bonusFor = (ok, checks, shown) => (ok && !shown && checks >= 1 && checks <= 3) ? BONUS[checks - 1] : 0;

  // ---------- analyst questions (answers come from the books, so they can't drift from the data) ----------
  const ids = COMPANIES.map(c => c.id);
  const maxBy = (r, f) => ids.slice().sort((x, y) => f(books(y, r)) - f(books(x, r)))[0];
  const QUESTIONS = [
    [ { q: "Which company earned the most net income this year?", a: () => maxBy(0, b => b.ni), why: "Bean Scene earned $17,600. Turbo Tacos had the biggest revenue but the smallest profit of the three that made money." },
      { q: "Which company paid out more in dividends than it earned?", a: () => "taco", why: "Turbo Tacos earned $6,000 and paid $20,000 in dividends, so its retained earnings went down." } ],
    [ { q: "Which company still had a net loss, but its loss got smaller and revenue more than doubled?", a: () => "paw", why: "PawPal's loss shrank from $20,000 to $6,000 while revenue went from $40,000 to $96,000." },
      { q: "Which company paid dividends in a year it lost money?", a: () => ids.filter(id => books(id, 1).ni < 0 && books(id, 1).div > 0)[0], why: "Turbo Tacos had a $4,000 net loss and still paid $12,000 in dividends, so retained earnings fell from $16,000 to $0." } ],
    [ { q: "Which company's net income fell the most from last year?", a: () => ids.slice().sort((x, y) => (books(x, 2).ni - books(x, 1).ni) - (books(y, 2).ni - books(y, 1).ni))[0], why: "Sole Revival went from $28,800 to $2,000. The new shop's rent, wages, and loan interest ate the profit." },
      { q: "Which company has more liabilities than assets?", a: () => ids.filter(id => books(id, 2).liab > books(id, 2).assets)[0], why: "Turbo Tacos owes $104,000 and only has $94,000 in assets. Its equity is negative." } ]
  ];

  // ---------- teachable moment after each round's market day ----------
  // big: the one idea of the round. clue: where each company's result was hiding in its statements.
  // remember: the takeaway students carry to the next round. prompt: the reflection question on every device.
  const STRONG = ["Name a line from a statement (net income, dividends, notes payable…)", "Use at least one real number from the game", "Say what you'll do, or look for, next time"];
  const LESSONS = [
    { big: "Revenue is not profit",
      sub: "Turbo Tacos had the biggest sales of the four and was the worst investment. The answer wasn't on the top line of the Income Statement. It was on the bottom line, and on the Retained Earnings Statement.",
      clue: { bean: "Net income $17,600 and a small loan getting smaller.", paw: "Expenses were bigger than revenue: a $20,000 net loss.",
        sole: "Kept 26 cents of every sales dollar. Barely any debt.", taco: "$150,000 in sales, but only $6,000 of net income, and it paid out $20,000 in dividends." },
      remember: "Start with net income, not revenue. Then check: is it paying out more than it earns?",
      prompt: "Which line on the statements did your group look at first when you invested? After seeing the results, where will you look first next round?",
      examples: ["We looked at revenue first and put 50% in Turbo Tacos because it had $150,000 in sales. It dropped 8%. Next round we'll start at net income and check whether dividends are bigger than what the company earned.",
        "We started with net income. Bean Scene made $17,600 and only had a $5,000 loan, so we put 60% there and it went up 9%. Next time I'll also use profit margin so I can compare a big company to a small one."] },
    { big: "Look at the trend, not just this year",
      sub: "PawPal still lost money, and its stock jumped 22%. The loss shrank from $20,000 to $6,000 while revenue more than doubled. Investors buy where a company is going, not just where it is.",
      clue: { bean: "Net income up 31%. Paid for a new cart with its own cash.", paw: "Still a net loss, but much smaller, and revenue more than doubled.",
        sole: "Net income jumped from $16,000 to $28,800. Profit margin rose to 32%.", taco: "Net loss, borrowed more, and still paid dividends. Retained earnings hit $0." },
      remember: "Compare to last year. Is net income getting better or worse? Is debt going up or down?",
      prompt: "Did your group change how it invested from Round 1? What made you change, or why did you stay the same?",
      examples: ["We changed. In Round 1 we skipped PawPal because of its net loss. This time we saw the loss shrink from $20,000 to $6,000 while revenue more than doubled, so we put 30% in and it went up 22%.",
        "We stayed with Bean Scene because its net income grew again and it paid for the new cart with its own cash instead of a loan. Staying worked (+12%), but we missed that PawPal's numbers were getting better."] },
    { big: "Growth costs money: watch expenses and debt",
      sub: "Sole Revival's revenue went UP and its stock went DOWN. Maya borrowed $60,000 for a second shop, and the new rent, wages, and interest ate almost all the profit. The Balance Sheet showed the loan; the Income Statement showed the cost.",
      clue: { bean: "Still profitable, almost no debt, but growth slowed.", paw: "First profit ever: $36,000. Revenue grew much faster than expenses.",
        sole: "Revenue up, but net income fell from $28,800 to $2,000, and it took on a $60,000 loan.", taco: "Owes $104,000 and owns only $94,000. Liabilities bigger than assets." },
      remember: "Revenue going up doesn't mean profit goes up. Check expenses, and check liabilities against assets.",
      prompt: "If you could give one tip to someone reading financial statements for the first time, what would it be? Use something that happened in this game.",
      examples: ["Check the Balance Sheet, not just sales. Sole Revival's revenue went up, but it borrowed $60,000 and its net income fell to $2,000, so its stock dropped 10%.",
        "Compare what a company owes to what it owns. Turbo Tacos owed $104,000 and only owned $94,000. That's why it fell 35% even though its revenue was the biggest all game."] }
  ];

  // ---------- intro lesson slides (projector) ----------
  const SLIDES = [
    { k: "Intro to Accounting", h: "Accounting is the language of business", b: ["It records what a business earns, spends, owns, and owes.", "Owners use it to run the business. Banks use it to decide on loans. Investors use it to decide where to put their money.", "Today you're the investors. You'll build the books, read them, and bet on them."] },
    { k: "The building blocks", h: "Five kinds of accounts", grid: [["Revenue", "Money earned from customers", "Sales Revenue, Service Revenue"], ["Expenses", "Costs of running the business", "Wages, Rent, Supplies, Interest"], ["Assets", "What the business owns", "Cash, Equipment, Supplies, Accounts Receivable"], ["Liabilities", "What the business owes", "Accounts Payable, Notes Payable (loans)"], ["Equity", "The owners' share", "Common Stock, Retained Earnings"]] },
    { k: "Statement 1", h: "Income Statement", f: "Revenue − Expenses = Net Income", b: ["Covers a period of time: “For the Year Ended December 31.”", "If expenses are bigger than revenue, it's a Net Loss.", "Only revenue and expense accounts go here."] },
    { k: "Statement 2", h: "Statement of Retained Earnings", f: "Beginning RE + Net Income − Dividends = Ending RE", b: ["Retained earnings are the profits the business has kept over its whole life.", "Dividends are profits paid out to the owners. They are NOT an expense.", "Pay out more than you earn, and retained earnings go down."] },
    { k: "Statement 3", h: "Balance Sheet", f: "Assets = Liabilities + Equity", b: ["A snapshot on one day: “December 31.”", "Equity = Common Stock + Ending Retained Earnings.", "If the two sides don't match, something is wrong. It always has to balance."] },
    { k: "How they connect", h: "Each statement feeds the next", flow: ["Income Statement", "Net Income", "Retained Earnings Statement", "Ending RE", "Balance Sheet"], b: ["That's why you build them in this order."] },
    { k: "Reading the books", h: "What investors look for", grid: [["Net income", "Is it making money? Is profit growing?", ""], ["Profit margin", "Net income ÷ revenue. How much of each sale it keeps.", ""], ["Dividends vs. net income", "Paying out more than it earns shrinks retained earnings.", ""], ["Debt", "Liabilities compared to assets. Too much debt is risky.", ""], ["Cash", "Can it pay its bills?", ""]] },
    { k: "The game", h: "Three investing rounds", b: ["Seed Round, Series A, Series B: one year of results each round.", "1. Build: your group sorts one company's accounts and builds its three statements. Right on the first check earns the most cash.", "2. Invest: read all four companies' statements, answer two analyst questions, and decide where your money goes.", "3. Market day: see what the market did and how your portfolio did.", "New groups after Round 1 and again after Round 2. Your money is yours. It follows you."] }
  ];

  return { START, BONUS, QBONUS, ROUNDS, A, HOME, HOMENAME, COMPANIES, byId, books, FIELDS, STEPS, STEPNAME, parse, checkStatement, checkSort, bonusFor, QUESTIONS, SLIDES, LESSONS, STRONG };
})();
