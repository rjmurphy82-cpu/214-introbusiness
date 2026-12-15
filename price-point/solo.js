/* Price Point and Break-Even Boss on your own: the class games' three businesses, played alone.
   The page loads /price-point/data.js (window.PP) or /break-even-boss/data.js (window.BB) before this file.
   Same data and math as the live games, and the same scoring:
   build bonuses for getting the numbers right on the first, second, or third check,
   a bonus for the manager's question, then the month's profit. No group, no teacher, no timer. */
"use strict";
(function () {
const BBM = !!window.BB, P = window.BB || window.PP, NAME = BBM ? "Break-Even Boss" : "Price Point", KEY = BBM ? "bbSolo" : "ppSolo", $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = n => Math.round(n).toLocaleString("en-US");
const money = n => P.fmt(n);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
function beep(f, d) { try { const c = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = .06; o.connect(g); g.connect(c.destination); const t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d); } catch (e) {} }
const optName = (R, o) => o ? R.options.find(x => x.id === o).name.replace(/^Option (\w): /, "$1: ") : "";
const choiceText = (R, o, p, mk) => BBM ? `${o ? optName(R, o) + ", " : ""}${mk ? R.mkt.name.toLowerCase() : "no " + R.mkt.name.toLowerCase()}, $${p}` : `${o ? optName(R, o) + " at " : ""}$${p}`;
const STEPHELP = BBM ? {
  costs: "Monthly fixed: weekly costs × 4, and leave out optional costs and anything paid last year. Variable per unit: per dozen ÷ 12, and a % fee × the price. Contribution margin = price − variable cost per unit.",
  be: "Break-even = total fixed costs ÷ contribution margin. Always round UP.",
  target: "Use what you've built. Read the question carefully: this one is different every round."
} : {
  costs: "Add up every fixed cost for the month. Variable cost per unit = all the per-unit costs added together. Contribution margin = price − variable cost per unit.",
  be: "Break-even = total fixed costs ÷ contribution margin. Always round UP.",
  target: "Units = (fixed costs + target profit) ÷ contribution margin. Round UP."
};
const cheatHTML = () => `<details class="cheat"><summary>Cheat sheet</summary><div class="cheatbody">
    <div><b>Variable cost</b>Changes with every unit sold<small>per oil change, per drink, per shirt</small></div>
    <div><b>Fixed cost</b>Same every month, no matter how many you sell<small>rent, salaries, leases, insurance</small></div>
    <div><b>Contribution margin</b>Price − Variable cost per unit</div>
    <div><b>Break-even units</b>Fixed costs ÷ Contribution margin<small>Always round UP</small></div>
    <div><b>Target-profit units</b>(Fixed costs + Target profit) ÷ Contribution margin<small>Round UP</small></div>
    <div><b>Profit</b>Contribution margin × Units sold − Fixed costs</div>${BBM ? `<div><b>Messy costs</b>Per week × 4 · Per dozen ÷ 12 · % fee × price<small>Paid last year? Not a monthly cost.</small></div><div><b>Ads worth it?</b>Extra units × contribution margin > ad cost</div>` : ""}</div></details>`;
const amtOf = c => BBM ? P.costAmt(c) : money(c.amt), perOf = c => BBM ? P.costPer(c) : "per " + c.per;
const costTable = (R, kind) => `<div class="ctab">${R.costs.map(c => `<div class="crow ${c.opt || c.mk ? "opt" : ""}"><span>${esc(c.n)}</span><b>${esc(amtOf(c))}</b><small>${esc(perOf(c))}</small>${kind ? `<em class="${c.k}">${c.k === "v" ? "Variable" : c.k === "f" ? "Fixed" : "Not monthly"}</em>` : ""}</div>`).join("")}</div>${R.options && R.options.some(o => o.cap) ? `<p class="note">${R.options.map(o => `${esc(o.name)}: room for ${num(o.cap)} ${esc(R.units)} a month`).join(" · ")}</p>` : ""}`;
const researchHTML = R => `<table class="rtab"><thead><tr><th>Price</th><th>Expected customers this month</th></tr></thead><tbody>
    ${R.prices.map(p => `<tr><td><b>$${p}</b></td><td>${num(R.research[p][0])} to ${num(R.research[p][1])} ${esc(R.units)}</td></tr>`).join("")}</tbody></table>${BBM ? `<p class="note">${esc(R.mkt.name)}: ${money(R.mkt.cost)} a month, brings in about ${Math.round(R.mkt.lift * 100)}% more customers.</p>` : ""}`;
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const top = () => window.scrollTo({ top: 0, behavior: "smooth" });

let G = null; // { name, r, total, rounds: [{bonus, qb, profit, o, p, q}], rec, order }

/* ---------- start ---------- */
function start() {
  const last = store.get(KEY, {});
  app.innerHTML = `<h1 class="title">${BBM ? "Break-Even <span>Boss" : "Price <span>Point"} on your own.</span></h1>
    <p class="lede">${BBM ? "The harder class game, played solo. Three businesses: a juice bar, a nail studio, and a mini golf course. Untangle messy costs (weekly bills, per-dozen supplies, card fees, and a cost paid last year), find break-even, then make three calls each month: price, cost plan, and marketing. The market doesn't always match the forecast, and sometimes you're full." : "The class game, played solo. Run three businesses for a month each: an oil change shop, a boba tea bar, and a custom tee shop. Sort the costs, find contribution margin, break-even, and target profit, then make the call on price and costs. The market decides how you did."}</p>
    <div class="panel"><h2>How you earn money</h2><ul>
      <li><b>Run the numbers:</b> ${money(P.BONUS[0])} for each step right on the first check, ${money(P.BONUS[1])} on the second, ${money(P.BONUS[2])} on the third. Three checks per step, then you can show the answer (no bonus).</li>
      <li><b>Manager's question:</b> ${money(P.QBONUS)} if you get it right.</li>
      <li><b>Market day:</b> your ${BBM ? "price, cost plan, and marketing call" : "price (and cost plan)"} earn the month's profit, or loss.</li></ul>
      ${last.best != null ? `<p class="note">Your best total on this device: <b>${money(last.best)}</b></p>` : ""}
      <p>Your name</p><input class="field" id="nm" maxlength="24" placeholder="Jordan M." value="${esc(last.name || "")}">
      <div class="err" id="er"></div><button class="btn main" id="go">Start Round 1</button></div>
    ${cheatHTML()}`;
  const go = () => { const n = $("#nm").value.trim(); if (!n) { $("#er").textContent = "Type your name first."; return; }
    store.set(KEY, { ...last, name: n }); G = { name: n, r: 0, total: 0, rounds: [] }; $("#who").textContent = n; $("#who").hidden = false; newRound(); };
  $("#go").onclick = go; $("#nm").onkeydown = e => { if (e.key === "Enter") go(); };
}

/* ---------- build ---------- */
function newRound() {
  const R = P.ROUNDS[G.r];
  G.rec = { ok: {}, ch: {}, sh: {}, v: {}, wr: {}, sort: {}, hint: {}, draft: {} };
  G.order = shuffle(R.costs.map((c, i) => i));
  G.dec = {};
  build(); top();
}
const bonusSoFar = () => P.STEPS.reduce((s, x) => s + P.bonusFor(!!G.rec.ok[x], G.rec.ch[x] || 0, G.rec.sh[x]), 0);
function stepHead(s, i) {
  const rec = G.rec, ch = rec.ch[s] || 0, ok = rec.ok[s], sh = rec.sh[s];
  const tag = ok ? (sh ? `<em class="shown">Answer shown · +$0</em>` : `<em class="okk">✓ +${money(P.bonusFor(true, ch, false))}</em>`) : ch ? `<em>${ch} of 3 checks used</em>` : `<em>${money(P.BONUS[0])} if right on the first check</em>`;
  return `<div class="step"><span>${i + 1}</span>${esc(P.STEPNAME[s])}${tag}</div>`;
}
function checkBar(s) {
  const rec = G.rec; if (rec.ok[s]) return "";
  const ch = rec.ch[s] || 0, wr = rec.wr[s];
  const msg = ch && wr ? (s === "sort" ? `${plural(wr.length, "cost")} in the wrong place (in red). Fix and check again.` : `${plural(wr.length, "answer")} not right yet (in red).`) : "";
  return `<div class="row checkbar">${ch < 3 ? `<button class="btn main" data-check="${s}">Check</button>` : `<button class="btn main" data-show="${s}">Show the answer</button>`}<span class="note ${ch ? "badtxt" : ""}">${msg}${ch >= 3 ? " Out of checks. Show the answer to keep going." : ""}</span></div>`;
}
function calcForm(s, i, R) {
  const rec = G.rec, wr = new Set(rec.ok[s] ? [] : (rec.wr[s] || [])), hints = rec.hint[s] || {}, done = rec.ok[s];
  const inp = ([f, label]) => { const saved = (rec.v[s] || {})[f] ?? "", val = done ? saved : (rec.draft[s + f] ?? saved);
    return `<div class="sl in ${wr.has(f) ? "bad" : ""}"><span>${esc(label)}</span><input id="f-${s}-${f}" data-f="${s}${f}" inputmode="decimal" autocomplete="off" value="${esc(val)}" ${done ? "disabled" : ""} placeholder="${(BBM ? R.steps[s].find(x => x[0] === f)[2] : s === "costs" ? "$" : "#")}"></div>${hints[f] && !done ? `<div class="hint">${esc(hints[f])}</div>` : ""}`; };
  return stepHead(s, i) + `<p class="note">${esc(STEPHELP[s])}</p>${s === "costs" ? costTable(R, true) : ""}<div class="paper work calc">${R.steps[s].map(inp).join("")}</div>${checkBar(s)}`;
}
function build() {
  const r = G.r, R = P.ROUNDS[r], rec = G.rec, wrongSort = new Set(rec.wr.sort || []);
  let html = `<div class="kick">Round ${r + 1} of 3 · Run the numbers</div>
    <div class="case"><div class="chead"><div><div class="kind">Your business this month</div><h2>${R.icon} ${esc(R.name)}</h2></div><div class="mine">Your total<b>${money(G.total + bonusSoFar())}</b></div></div>
    <div class="cbody one"><div class="cline sit"><b>${esc(R.what)}</b>${esc(R.news)}</div></div></div>${cheatHTML()}`;
  html += stepHead("sort", 0) + `<p class="note">${BBM ? `Tap Variable, Fixed, or Neither for each cost. Variable = changes with every ${esc(R.unit)}. Fixed = paid every month (optional marketing counts as fixed). Neither = not a monthly cost.` : `Tap Variable or Fixed for each cost. Variable = changes with every ${esc(R.unit)}. Fixed = same every month.`}</p>
    <div class="sortlist">${G.order.map(i => { const c = R.costs[i], v = rec.sort[i], bad = !rec.ok.sort && wrongSort.has(String(i));
      return `<div class="srow ${bad ? "bad" : ""} ${rec.ok.sort ? "done" : ""}"><span class="sn">${esc(c.n)}</span><span class="sa">${money(c.amt)}<small> / ${esc(c.per)}</small></span>
        <div class="sbtn vf ${BBM ? "three" : ""}">${(BBM ? [["v", "Variable"], ["f", "Fixed"], ["x", "Neither"]] : [["v", "Variable"], ["f", "Fixed"]]).map(([h, t]) => `<button data-sort="${i}" data-h="${h}" class="${v === h ? "on" : ""}" ${rec.ok.sort ? "disabled" : ""}>${t}</button>`).join("")}</div></div>`; }).join("")}</div>${checkBar("sort")}`;
  if (rec.ok.sort) html += calcForm("costs", 1, R);
  if (rec.ok.costs) html += calcForm("be", 2, R);
  if (rec.ok.be) html += calcForm("target", 3, R);
  if (rec.ok.target) html += `<div class="fb"><b>Numbers done: +${money(bonusSoFar())}</b>Keep your break-even numbers in mind. Next you read the market research and make the call.</div><div class="row"><button class="btn main" id="next">Make the call ▶</button></div>`;
  app.innerHTML = `<div class="qwrap play">${html}</div>`;
  app.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => { rec.sort[b.dataset.sort] = b.dataset.h; keepScroll(build); });
  app.querySelectorAll("input[data-f]").forEach(inp => inp.oninput = () => { rec.draft[inp.dataset.f] = inp.value; });
  app.querySelectorAll("[data-check]").forEach(b => b.onclick = () => doCheck(b.dataset.check));
  app.querySelectorAll("[data-show]").forEach(b => b.onclick = () => doShow(b.dataset.show));
  if ($("#next")) $("#next").onclick = () => { decide(); top(); };
}
function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
function doCheck(s) {
  const r = G.r, R = P.ROUNDS[r], rec = G.rec;
  rec.ch[s] = (rec.ch[s] || 0) + 1;
  if (s === "sort") { const res = P.checkStep(r, "sort", rec.sort); rec.wr.sort = res.wrong; if (res.ok) rec.ok.sort = true; }
  else { const vals = {}; R.steps[s].forEach(([k]) => { const el = document.getElementById(`f-${s}-${k}`); vals[k] = el ? el.value.trim() : ""; });
    rec.v[s] = vals; const res = P.checkStep(r, s, vals); rec.wr[s] = res.wrong; rec.hint[s] = res.hints; if (res.ok) rec.ok[s] = true; }
  beep(rec.ok[s] ? 880 : 220, .08);
  keepScroll(build);
  if (rec.ok[s]) setTimeout(() => { const el = app.querySelectorAll(".step")[P.STEPS.indexOf(s) + 1] || $("#next"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
}
function doShow(s) {
  const r = G.r, R = P.ROUNDS[r], rec = G.rec; rec.sh[s] = true; rec.ok[s] = true;
  if (s === "sort") R.costs.forEach((c, i) => rec.sort[i] = c.k);
  else { const v = {}; R.steps[s].forEach(([k]) => v[k] = String(P.ANS[r][k])); rec.v[s] = v; }
  keepScroll(build);
}

/* ---------- decide ---------- */
function decide() {
  const r = G.r, R = P.ROUNDS[r], d = G.dec, rec = G.rec;
  const myNums = ["be", "target"].flatMap(s => R.steps[s].map(([k, n]) => ({ n, v: (rec.v[s] || {})[k] }))).filter(x => x.v);
  const ready = d.p != null && (!R.options || d.o) && (!BBM || d.mset);
  app.innerHTML = `<div class="qwrap play"><div class="kick">Round ${r + 1} of 3 · ${R.icon} ${esc(R.name)} · Make the call</div>
    <div class="banner"><span>Your total</span><b>${money(G.total + bonusSoFar() + (d.q === R.q.a ? P.QBONUS : 0))}</b><small>includes +${money(bonusSoFar())} from running the numbers</small></div>
    <div class="step"><span>1</span>Read the market research</div>
    <div class="packet"><div class="news"><b>${esc(R.what)}</b> ${esc(R.news)}</div>${researchHTML(R)}
      ${myNums.length ? `<div class="mynums"><b>Your numbers:</b> ${myNums.map(x => `${esc(x.n)}: <b>${esc(x.v)}</b>`).join(" · ")}</div>` : ""}
      <p class="note">Compare each price's customers to its break-even point. Profit = contribution margin × customers − fixed costs.</p></div>
    <div class="step"><span>2</span>Manager's question <em>${money(P.QBONUS)}</em></div>
    <div class="aq"><p>${esc(R.q.q)}</p><div class="sopts">${R.q.o.map((o, k) => `<button class="sopt ${d.q === k ? "on" : ""} ${d.q != null && k === R.q.a ? "right" : ""}" data-q="${k}" ${d.q != null ? "disabled" : ""}><b>${esc(o)}</b></button>`).join("")}</div>
      ${d.q != null ? `<div class="fb ${d.q === R.q.a ? "" : "no"}"><b>${d.q === R.q.a ? `Right! +${money(P.QBONUS)}` : "Not this time"}</b>${esc(R.q.why)}</div>` : ""}</div>
    <div class="step"><span>3</span>Make the call</div>
    ${R.options ? `<p class="note">Pick a cost plan:</p><div class="opts2">${R.options.map(o => `<button class="ocard ${d.o === o.id ? "on" : ""}" data-o="${o.id}"><b>${esc(o.name)}</b><span>${esc(o.desc)}</span></button>`).join("")}</div>` : ""}
    ${BBM ? `<p class="note">${esc(R.mkt.name)}? (${money(R.mkt.cost)} a month, about ${Math.round(R.mkt.lift * 100)}% more customers)</p>
    <div class="opts2">${[[false, "No " + R.mkt.name.toLowerCase(), "Keep fixed costs lower."], [true, "Buy " + R.mkt.name.toLowerCase(), `+${money(R.mkt.cost)} fixed, about ${Math.round(R.mkt.lift * 100)}% more customers.`]].map(([v, t, dd]) => `<button class="ocard ${d.mset && !!d.m === v ? "on" : ""}" data-m="${v ? 1 : 0}"><b>${esc(t)}</b><span>${esc(dd)}</span></button>`).join("")}</div>` : ""}
    <p class="note">Pick a price for the month:</p>
    <div class="prices">${R.prices.map(p => `<button class="pbtn ${+d.p === p ? "on" : ""}" data-p="${p}">$${p}</button>`).join("")}</div>
    <div class="buybar"><span>${ready ? `Your call: <b>${esc(choiceText(R, d.o, +d.p, d.m))}</b>` : "Pick " + (R.options ? "a cost plan, " : "") + (BBM ? "marketing, and " : "") + "a price"}</span>
      <button class="btn main" id="lock" ${ready && d.q != null ? "" : "disabled"}>${d.q == null ? "Answer the question first" : "Lock it in: market day ▶"}</button></div></div>`;
  app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { d.q = +b.dataset.q; beep(d.q === R.q.a ? 880 : 220, .08); keepScroll(decide); });
  app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { d.o = b.dataset.o; keepScroll(decide); });
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { d.p = +b.dataset.p; keepScroll(decide); });
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { d.m = b.dataset.m === "1"; d.mset = true; keepScroll(decide); });
  $("#lock").onclick = () => { if (!ready || d.q == null) return; beep(660, .06); market(); top(); };
}

/* ---------- market day + lesson ---------- */
function market() {
  const r = G.r, R = P.ROUNDS[r], d = G.dec, o = d.o || null, p = d.p, mk = !!d.m;
  const profit = BBM ? P.profit(R, o, mk, p) : P.profit(R, o, p), cust = BBM ? P.served(R, o, mk, p) : R.demand[p], be = BBM ? P.be(R, o, mk, p) : P.be(R, o, p);
  const g = P.grid(r).map(x => ({ ...x, cust: BBM ? x.sold : x.cust })), best = g[0], same = x => x.p === p && x.opt === o && (!BBM || x.mk === mk), rank = g.findIndex(same) + 1;
  const wanted = BBM ? P.demand(R, mk, p) : cust;
  const bonus = bonusSoFar(), qb = d.q === R.q.a ? P.QBONUS : 0;
  G.rounds[r] = { bonus, qb, profit, o, p, mk, rank, first: P.STEPS.filter(k => G.rec.ok[k] && G.rec.ch[k] === 1 && !G.rec.sh[k]).length };
  G.total += bonus + qb + profit;
  let read;
  const C = (o2, p2, m2) => choiceText(R, o2, p2, m2);
  if (rank === 1) read = `Best call of the month. ${num(cust)} ${R.units} came, ${num(cust - be)} more than your break-even of ${num(be)}, and each one past break-even added ${money(P.cm(R, o, p))} of profit.`;
  if (BBM && wanted > cust) read += ` You were full: ${num(wanted)} wanted in, but only ${num(cust)} fit.`;
  else if (profit < 0) read = `You lost ${money(-profit)}. Only ${num(cust)} ${R.units} came, but you needed ${num(be)} to break even. The best call, ${C(best.opt, best.p, best.mk)}, broke even at ${num(best.be)} and earned ${money(best.profit)}.`;
  else read = `You made ${money(profit)}: ${num(cust)} ${R.units} vs. a break-even of ${num(be)}. The best call, ${C(best.opt, best.p, best.mk)}, earned ${money(best.profit)} (${num(best.cust)} customers vs. a break-even of ${num(best.be)}).`;
  const L = P.LESSONS[r], last = r >= P.ROUNDS.length - 1;
  app.innerHTML = `<div class="qwrap"><div class="kick">${R.icon} ${esc(R.name)} · Market day</div>
    <div class="banner ${profit >= 0 ? "up" : "dn"}"><span>Your profit this month</span><b>${money(profit)}</b><small>${esc(C(o, p, mk))}</small></div>
    <div class="mystats">
      <div><span>Customers who came</span><b>${num(cust)}</b><small>${esc(R.units)}</small></div>
      <div><span>Your break-even</span><b>${num(be)}</b><small>${cust >= be ? `beat it by ${num(cust - be)}` : `missed it by ${num(be - cust)}`}</small></div>
      <div><span>Best call</span><b>${money(best.profit)}</b><small>${esc(C(best.opt, best.p, best.mk))}</small></div></div>
    <div class="fb ${profit < 0 ? "no" : ""}"><b>Your call: ${esc(C(o, p, mk))}</b>${esc(read)}</div>
    <div class="step"><span>✓</span>Every choice this month</div>
    <table class="rtab"><thead><tr><th>Call</th><th>Break-even</th><th>${BBM ? "Served" : "Customers"}</th><th>Profit</th></tr></thead><tbody>
      ${g.map(x => `<tr${same(x) ? ' style="background:#fff3c4;font-weight:700"' : ""}><td>${esc(C(x.opt, x.p, x.mk))}</td><td>${num(x.be)}</td><td>${num(x.cust)}</td><td>${money(x.profit)}</td></tr>`).join("")}</tbody></table>
    <h2 class="lbig">${esc(L.big)}</h2><div class="remember"><b>Remember</b>${esc(L.remember)}</div>
    <div class="banner"><span>Your total after ${R.label}</span><b>${money(G.total)}</b><small>+${money(bonus)} numbers · +${money(qb)} question · ${money(profit)} profit</small></div>
    <details class="exs"><summary>Reflect (optional): ${esc(L.prompt)}</summary>${L.examples.map((x, k) => `<div class="ex"><span>Example ${"AB"[k]}</span>${esc(x)}</div>`).join("")}</details>
    <div class="row"><button class="btn main" id="nx">${last ? "See my final results ▶" : `Next: Round ${r + 2}, ${esc(P.ROUNDS[r + 1].name)} ▶`}</button></div></div>`;
  $("#nx").onclick = () => { if (last) return finish(); G.r++; newRound(); };
}
function finish() {
  const s = store.get(KEY, {}); const best = s.best == null ? G.total : Math.max(s.best, G.total); store.set(KEY, { ...s, best });
  const firsts = G.rounds.reduce((a, x) => a + x.first, 0);
  app.innerHTML = `<div class="qwrap"><div class="wait"><div class="kick">${NAME} · On your own · Final</div><h2>${esc(G.name)}</h2>
    <div class="big">${money(G.total)}</div><p>your total from three months of running businesses${best === G.total ? " · your best yet on this device" : ` · your best: ${money(best)}`}</p></div>
    <table class="rtab"><thead><tr><th>Business</th><th>Your call</th><th>Numbers</th><th>Question</th><th>Profit</th></tr></thead><tbody>
      ${G.rounds.map((x, r) => { const R = P.ROUNDS[r]; return `<tr><td>${R.icon} ${esc(R.name)}</td><td>${esc(choiceText(R, x.o, x.p, x.mk))}${x.rank === 1 ? " ★" : ""}</td><td>+${money(x.bonus)}</td><td>+${money(x.qb)}</td><td>${money(x.profit)}</td></tr>`; }).join("")}</tbody></table>
    <p class="note">${firsts} of 12 build steps right on the first check. ★ = the best call of the month.${firsts < 12 ? " Play again and try to get every step on the first check." : ""}</p>
    <div class="row"><button class="btn main" id="again">Play again</button>${BBM ? `<a class="btn" style="text-decoration:none" href="/price-point/solo">Try Price Point on your own</a>` : `<a class="btn" style="text-decoration:none" href="/break-even-boss/solo">Try Break-Even Boss on your own</a>`}<a class="btn" style="text-decoration:none" href="/">All games</a></div></div>`;
  $("#again").onclick = () => { G = { name: G.name, r: 0, total: 0, rounds: [] }; newRound(); };
}
start();
})();
