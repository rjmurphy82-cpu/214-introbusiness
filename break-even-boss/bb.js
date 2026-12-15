/* Break-Even Boss: harder managerial accounting game (a second game after Price Point, same engine).
   Messier costs (weekly, per dozen, % fees, a cost paid last year), three decisions a month (price, cost plan, marketing),
   capacity in Round 3, and demand that can land low or high in the research range.
   Optional intro lesson on the projector, then three rounds. Each round every group runs the same business for a month:
     1. Build: sort the business's costs into fixed or variable, then work out total fixed costs and contribution
        margin, the break-even point, and the units needed for a target profit. Fewer checks = more cash.
     2. Decide: read the market research, answer the manager's question, and make the call (price, and in
        Rounds 2 and 3 a fixed-vs-variable cost choice).
     3. Market day: customers come in, every group's profit lands, and the class sees how every choice would have done.
     4. Teachable moment: the round's big idea, how the class did, and a graded reflection on every device.
   Groups of 3 (or 2), mixed after Round 1 and after Round 2. Each student keeps their own running total.
   Storage: /api/live (codes under ibl:), game type "bboss", kept 14 days so a class can finish another day. */
"use strict";
const P = window.BB, K = window.KIT;
const { $, esc, num, ord, plural, andList, ROLE } = K;
const app = $("#app");
const GAME = "bboss";
const PATH = "/break-even-boss/";
const money = n => P.fmt(n);
const RN = r => P.ROUNDS[r].name;
const optName = (R, o) => o ? R.options.find(x => x.id === o).name.replace(/^Option (\w): /, "$1: ") : "";
const choiceText = (R, o, mk, p) => `${o ? optName(R, o) + ", " : ""}${mk ? R.mkt.name.toLowerCase() : "no " + (R.mkt.name === "Ads" ? "ads" : R.mkt.name.toLowerCase())}, $${p}`;

const hdr = () => `<h1 class="title">Break-Even <span>Boss.</span></h1>
  <p class="lede">${ROLE === "teacher"
    ? "Teacher screen for the projector. The harder follow-up to Price Point: messier costs, and three decisions a month (price, cost plan, marketing). Demand doesn't always match the forecast, and in Round 3 capacity matters. Groups get mixed after Round 1 and again after Round 2."
    : "Join with your first name. Your group runs a business for a month: untangle its costs, find break-even, and make three calls: price, cost plan, and marketing. Three businesses, new groups twice. Your money follows you."}</p>`;

function cheatHTML() {
  return `<details class="cheat"><summary>Cheat sheet</summary><div class="cheatbody">
    <div><b>Variable cost</b>Changes with every unit sold<small>per oil change, per drink, per shirt</small></div>
    <div><b>Fixed cost</b>Same every month, no matter how many you sell<small>rent, salaries, leases, insurance</small></div>
    <div><b>Contribution margin</b>Price − Variable cost per unit</div>
    <div><b>Break-even units</b>Fixed costs ÷ Contribution margin<small>Always round UP</small></div>
    <div><b>Target-profit units</b>(Fixed costs + Target profit) ÷ Contribution margin<small>Round UP</small></div>
    <div><b>Profit</b>Contribution margin × Units sold − Fixed costs</div>
    <div><b>Messy costs</b>Per week × 4 · Per dozen ÷ 12 · % fee × price<small>Paid last year? Not a monthly cost.</small></div>
    <div><b>Ads worth it?</b>Extra units × contribution margin > ad cost</div></div></details>`;
}
function costTable(R, opts = {}) {
  return `<div class="ctab">${R.costs.map(c => `<div class="crow ${c.opt || c.mk ? "opt" : ""}"><span>${esc(c.n)}</span><b>${esc(P.costAmt(c))}</b><small>${esc(P.costPer(c))}</small>${opts.kind ? `<em class="${c.k}">${c.k === "v" ? "Variable" : c.k === "f" ? "Fixed" : "Not monthly"}</em>` : ""}</div>`).join("")}</div>${R.options && R.options.some(o => o.cap) ? `<p class="note">${R.options.map(o => `${esc(o.name)}: room for ${num(o.cap)} ${esc(R.units)} a month`).join(" · ")}</p>` : ""}`;
}
function researchHTML(R) {
  return `<table class="rtab"><thead><tr><th>Price</th><th>Expected customers this month</th></tr></thead><tbody>
    ${R.prices.map(p => `<tr><td><b>$${p}</b></td><td>${num(R.research[p][0])} to ${num(R.research[p][1])} ${esc(R.units)}</td></tr>`).join("")}</tbody></table>
    <p class="note">${esc(R.mkt.name)}: ${money(R.mkt.cost)} a month, brings in about ${Math.round(R.mkt.lift * 100)}% more customers.</p>`;
}

function home() { K.stopTick(); document.body.classList.remove("wide", "finale-on"); app.style.zoom = ""; $("#who").hidden = true; ROLE === "teacher" ? hostSetup() : stuStart(); }

/* ============================================================ HOST */
let H = null;
async function hostSetup() {
  const N = await K.net("bbossMock").catch(() => null); if (!N) { K.needSetup(hdr()); app.insertAdjacentHTML("beforeend", `<div class="panel"><a class="btn" style="text-decoration:none" href="/break-even-boss/solo">Play on my own</a></div>`); return; }
  const cfg = { size: 3, bsecs: 720, isecs: 360 };
  app.innerHTML = `${hdr()}<div class="panel wide-panel"><h2>Host a game</h2>
    <p>Group size (the game mixes the groups after Round 1 and again after Round 2):</p>
    <div class="seg" data-k="size"><button data-v="3" aria-pressed="true">Groups of 3</button><button data-v="2">Pairs</button></div>
    <p>Time to build the numbers (sort costs, contribution margin, break-even, target profit):</p>
    <div class="seg" data-k="bsecs"><button data-v="480">8 min</button><button data-v="600">10 min</button><button data-v="720" aria-pressed="true">12 min</button><button data-v="900">15 min</button></div>
    <p>Time to read the research and decide:</p>
    <div class="seg" data-k="isecs"><button data-v="240">4 min</button><button data-v="360" aria-pressed="true">6 min</button><button data-v="480">8 min</button></div>
    <p class="note">About 70 minutes with the defaults, plus the 6-slide intro. Play Price Point first: this game assumes students already know contribution margin and break-even. Everyone starts at $0 and keeps their own total. Cash bonuses: ${money(P.BONUS[0])} for each build step right on the first check (${money(P.BONUS[1])} second, ${money(P.BONUS[2])} third) and ${money(P.QBONUS)} for the manager's question. Then the month's profit or loss from the group's decision. Games last 14 days, so you can resume another day.</p>
    <div class="err" id="er"></div><button class="btn main" id="go">Create game</button>
    <div class="resume"><span>Resume a game:</span><input class="field" id="rc" inputmode="numeric" maxlength="4" placeholder="code"><button class="btn" id="rs">Resume</button></div></div>`;
  app.querySelectorAll(".seg[data-k]").forEach(sg => sg.onclick = e => { const b = e.target.closest("button"); if (!b) return;
    [...sg.children].forEach(x => x.setAttribute("aria-pressed", x === b)); cfg[sg.dataset.k] = +b.dataset.v; });
  $("#go").onclick = async () => {
    $("#go").disabled = true;
    try {
      const code = await K.newCode(N);
      const meta = { created: Date.now(), game: GAME, kind: "engagement", rounds: 3, size: cfg.size, bsecs: cfg.bsecs, isecs: cfg.isecs };
      const state = { phase: "lobby", tot: {}, val: {} };
      await N.set("games/" + code, { ...meta, state });
      startHost(N, code, meta, state, {});
    } catch (e) { $("#er").textContent = "Couldn't reach the class game database."; $("#go").disabled = false; }
  };
  $("#rs").onclick = async () => {
    const code = $("#rc").value.trim(); if (!/^\d{4}$/.test(code)) { $("#er").textContent = "The code is 4 numbers."; return; }
    try { const g = await N.get("games/" + code);
      if (!g || g.game !== GAME) { $("#er").textContent = "No Break-Even Boss game with that code."; return; }
      try { await fetch("/api/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "keep", path: "games/" + code }) }); } catch (e) {}
      const { state, players, ...meta } = g; startHost(N, code, meta, state || { phase: "lobby", tot: {}, val: {} }, players || {});
    } catch (e) { $("#er").textContent = "Couldn't reach the class game database."; }
  };
}
function startHost(N, code, meta, state, players) {
  H = { N, code, meta, state, players };
  H.off = N.on("games/" + code + "/players", v => { H.players = v || {}; hostRender(true); });
  hostRender();
}
function hostSet(state) { K.stopTick(); H.state = state; H.rq = null; H.N.set("games/" + H.code + "/state", state).catch(() => {}); hostRender(); }
function hostRender(fromPlayers) {
  const st = H.state;
  if (fromPlayers && !["lobby", "intro", "seat", "build", "decide", "lesson"].includes(st.phase)) return;
  ({ lobby: hostLobby, intro: hostIntro, seat: hostSeat, build: hostBuild, decide: hostDecide, market: hostMarket, lesson: hostLesson, results: hostResults, end: hostEnd })[st.phase](fromPlayers);
}
function hostLobby() {
  app.innerHTML = K.lobbyHTML(H, "Break-Even Boss", PATH, `3 businesses · groups of ${H.meta.size === 3 ? "3" : "2"} · groups mix after Round 1 and Round 2 · everyone starts at $0`);
  const row = app.querySelector("#start").parentNode;
  row.insertAdjacentHTML("afterbegin", `<button class="btn main" id="intro">Teach the intro first</button>`);
  $("#intro").onclick = () => hostSet({ ...H.state, phase: "intro", slide: 0 });
  $("#start").onclick = () => makeGroups(H.state);
  $("#end").onclick = hostErase;
  K.fit();
}
function makeGroups(st) {
  const ids = K.activeIds(H); if (ids.length < 2) return hostSet({ ...st, phase: "lobby" });
  const val = { ...(st.val || {}) }; ids.forEach(p => { if (val[p] == null) val[p] = 0; });
  hostSet({ phase: "seat", r: 0, groups: K.groupUp(ids, {}, H.meta.size), hist: {}, val, tot: { ...val }, log: [], names: K.namesMap(H) });
}
function slideHTML(s, i, n) {
  let body = "";
  if (s.f) body += `<div class="formula">${esc(s.f)}</div>`;
  if (s.grid) body += `<div class="sgrid5">${s.grid.map(g => `<div><b>${esc(g[0])}</b><span>${esc(g[1])}</span>${g[2] ? `<small>${esc(g[2])}</small>` : ""}</div>`).join("")}</div>`;
  if (s.b) body += `<ul class="sbul">${s.b.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return `<div class="slide"><div class="kick">${esc(s.k)} · ${i + 1} of ${n}</div><h2>${esc(s.h)}</h2>${body}</div>`;
}
function hostIntro(fromPlayers) {
  const st = H.state, i = st.slide || 0, n = P.SLIDES.length, ps = K.activeIds(H).length;
  if (fromPlayers && !$("#mk")) { const c = $("#pc"); if (c) c.textContent = plural(ps, "player") + " joined · code " + H.code; return; }
  app.innerHTML = slideHTML(P.SLIDES[i], i, n) + `<div class="row slidebar"><span class="note" id="pc">${plural(ps, "player")} joined · code ${H.code}</span><span style="flex:1"></span>
    <button class="btn" id="pv" ${i ? "" : "disabled"}>← Back</button>${i < n - 1 ? `<button class="btn main" id="nx">Next →</button>` : `<button class="btn main" id="mk" ${ps >= 2 ? "" : "disabled"}>Make the groups →</button>`}</div>`;
  $("#pv").onclick = () => hostSet({ ...st, slide: i - 1 });
  if ($("#nx")) $("#nx").onclick = () => hostSet({ ...st, slide: i + 1 });
  if ($("#mk")) $("#mk").onclick = () => makeGroups(st);
  K.fit();
}
function hostSeat(fromPlayers) {
  const st = H.state, patched = K.patchGroups(st.groups, K.activeIds(H), H.meta.size);
  if (JSON.stringify(patched) !== JSON.stringify(st.groups)) {
    const val = { ...(st.val || {}) }; patched.flat().forEach(p => { if (val[p] == null) val[p] = 0; });
    return hostSet({ ...st, groups: patched, val, tot: { ...val }, names: K.namesMap(H) });
  }
  if (fromPlayers && H.rq === "seat") return;
  H.rq = "seat";
  const R = P.ROUNDS[st.r];
  const sub = st.r === 0 ? "Sit with your group. One device can do the work, and every device in the group shows the same screen."
    : st.r === 1 ? "Mix #1! Find your new group. Your money comes with you." : "Mix #2! Last new group. Your money comes with you.";
  app.innerHTML = K.seatHTML(H, { sub, go: `Everyone's seated: open ${R.name} →` });
  const h2 = app.querySelector(".hostbar h2"); if (h2) h2.textContent = st.r === 0 ? "Find your group" : "New groups";
  const k = app.querySelector(".hostbar .kick"); if (k) k.textContent = `Round ${st.r + 1} of 3 · ${R.icon} ${R.name}`;
  app.querySelectorAll(".pcard .tn").forEach(tn => { const x = tn.querySelector("button.x[data-p]"), em = tn.querySelector("em"); if (x && em) em.textContent = money(st.val[x.dataset.p] || 0); });
  $("#go").onclick = () => hostSet({ ...st, phase: "build", endsAt: Date.now() + H.meta.bsecs * 1000, prog: {}, hist: K.addHist(st.hist, st.groups), names: K.namesMap(H) });
  K.bindRemove(H, () => { H.rq = null; hostSeat(); });
  K.fit();
}
function groupRec(g, field, r, players) {
  let best = null;
  g.forEach(p => { const c = players[p] && players[p][field] && players[p][field][r]; if (c && (!best || (c.at || 0) > (best.at || 0))) best = c; });
  return best;
}
const stepsOk = c => !c || !c.ok ? 0 : P.STEPS.filter(s => c.ok[s]).length;
function syncProg(recs) {
  const st = H.state, prog = {}; recs.forEach((c, i) => { if (c) prog[i] = c; });
  if (JSON.stringify(prog) !== JSON.stringify(st.prog || {})) {
    H.state = { ...st, prog };
    clearTimeout(H.pt); H.pt = setTimeout(() => H.N.set("games/" + H.code + "/state", H.state).catch(() => {}), 500);
  }
}
function plusTime(key, secs) { const st = H.state; hostSet({ ...st, [key]: Math.max(Date.now(), st[key]) + secs * 1000 }); }
function hostBuild() {
  const st = H.state, R = P.ROUNDS[st.r], recs = st.groups.map(g => groupRec(g, "bk", st.r, H.players)), done = recs.filter(c => stepsOk(c) === 4).length;
  syncProg(recs);
  if (H.rq !== "build" + st.r + "|" + st.endsAt) {
    H.rq = "build" + st.r + "|" + st.endsAt;
    app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · Step 1</div><h2>${R.icon} ${esc(R.name)}: run the numbers</h2></div>
      <div class="clock"><div class="secs big">${K.clockText(H.meta.bsecs)}</div><div class="count" id="cnt"></div></div></div>
      ${K.timerHTML(H.meta.bsecs)}
      <div class="revgrid"><div><p class="lead">${esc(R.what)} ${esc(R.news)}</p>${costTable(R)}</div>
      <div><div class="stepkey">${P.STEPS.map((s, i) => `<span><b>${i + 1}</b> ${esc(P.STEPNAME[s])}</span>`).join("")}</div>
        <div class="gprog" id="gp"></div>
        <p class="note">Right on the first check: ${money(P.BONUS[0])} per step for everyone in the group. Second check ${money(P.BONUS[1])}, third ${money(P.BONUS[2])}.</p></div></div>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="ans">Answer key</button><button class="btn" id="plus">+2 minutes</button><button class="btn" id="close">Close building now</button></div>`;
    $("#close").onclick = () => hostCloseBuild();
    $("#plus").onclick = () => plusTime("endsAt", 120);
    $("#ans").onclick = () => answerKey();
    K.startTimer(app, H.meta.bsecs, st.endsAt, () => setTimeout(hostCloseBuild, 3000));
    K.fit();
  }
  $("#cnt").textContent = `${done} of ${st.groups.length} groups done`;
  $("#gp").innerHTML = st.groups.map((g, i) => { const n = stepsOk(recs[i]);
    return `<div class="gp ${n === 4 ? "done" : ""}"><span class="pn">${i + 1}</span><div class="gpt"><b>${esc(g.map(p => K.nameOf(H, p)).join(" & "))}</b><div class="pips">${[1, 2, 3, 4].map(k => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</div></div></div>`; }).join("");
  if (st.groups.length && done >= st.groups.length && !H.closing) { H.closing = setTimeout(() => { H.closing = null; if (H.state.phase === "build") hostCloseBuild(); }, 2500); }
}
function answerKey() {
  const st = H.state, r = st.r, R = P.ROUNDS[r];
  const box = document.createElement("div"); box.className = "overlay";
  box.innerHTML = `<div class="ovin"><div class="row"><div class="kick">Answer key · ${esc(R.name)}</div><span style="flex:1"></span><button class="btn" id="ovx">Close</button></div>
    <div class="revgrid"><div><div class="skh">Fixed or variable</div>${costTable(R, { kind: true })}</div>
    <div>${["costs", "be", "target"].map(s => `<div class="skh">${esc(P.STEPNAME[s])}</div><div class="akey">${R.steps[s].map(([k, n]) => `<div><span>${esc(n)}</span><b>${R.steps[s].find(x => x[0] === k)[2] === "$" ? money(P.ANS[r][k]) : num(P.ANS[r][k])}</b></div>`).join("")}</div>`).join("")}
      <div class="skh">Every choice this month</div>${gridHTML(r)}</div></div></div>`;
  box.querySelector("#ovx").onclick = () => box.remove();
  document.body.appendChild(box);
}
function gridHTML(r, counts) {
  const R = P.ROUNDS[r], g = P.grid(r), best = g[0].profit;
  const capd = !!R.cap;
  return `<table class="gtab"><thead><tr><th>Choice</th><th>Break-even</th><th>Customers</th>${capd ? "<th>Served</th>" : ""}<th>Profit</th>${counts ? "<th>Groups</th>" : ""}</tr></thead><tbody>
    ${g.map(x => `<tr class="${x.profit === best ? "best" : x.profit < 0 ? "loss" : ""}"><td><b>${esc(choiceText(R, x.opt, x.mk, x.p))}</b></td><td>${num(x.be)}</td><td>${num(x.demand)}</td>${capd ? `<td class="${x.sold < x.demand ? "capd" : ""}">${num(x.sold)}</td>` : ""}<td class="pf">${money(x.profit)}</td>${counts ? `<td>${counts[(x.opt || "") + (x.mk ? "M" : "") + x.p] || 0}</td>` : ""}</tr>`).join("")}</tbody></table>`;
}
async function hostCloseBuild() {
  if (H.state.phase !== "build" || H.closingNow) return; H.closingNow = true; K.stopTick(); clearTimeout(H.pt);
  try { H.players = (await H.N.get(`games/${H.code}/players`)) || H.players; } catch (e) {}
  const st = H.state, recs = st.groups.map(g => groupRec(g, "bk", st.r, H.players));
  const res = recs.map(c => { const o = { total: 0 }; P.STEPS.forEach(s => { const ok = !!(c && c.ok && c.ok[s]), ch = (c && c.ch && c.ch[s]) || 0, sh = !!(c && c.sh && c.sh[s]);
    const b = P.bonusFor(ok, ch, sh); o[s] = { ok, ch, sh, b }; o.total += b; }); return o; });
  const val = { ...st.val }; st.groups.forEach((g, i) => g.forEach(p => { val[p] = (val[p] || 0) + res[i].total; }));
  const first = {}; P.STEPS.forEach(s => first[s] = res.filter(x => x[s].ok && x[s].ch === 1 && !x[s].sh).length);
  const log = [...(st.log || []).filter(x => x.r !== st.r), { r: st.r, n: st.groups.length, first }];
  H.closingNow = false;
  hostSet({ ...st, phase: "decide", bres: res, val, tot: { ...val }, log, prog: {}, iEnds: Date.now() + H.meta.isecs * 1000, names: K.namesMap(H) });
}
function hostDecide() {
  const st = H.state, R = P.ROUNDS[st.r], recs = st.groups.map(g => groupRec(g, "dc", st.r, H.players)), done = recs.filter(c => c && c.lock).length;
  syncProg(recs);
  if (H.rq !== "dec" + st.r + "|" + st.iEnds) {
    H.rq = "dec" + st.r + "|" + st.iEnds;
    const res = st.bres || [], lg = (st.log.find(x => x.r === st.r) || {}).first || {};
    app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · ${R.icon} ${esc(R.name)} · Step 2</div><h2>Make the call</h2></div>
      <div class="clock"><div class="secs big">${K.clockText(H.meta.isecs)}</div><div class="count" id="cnt"></div></div></div>
      ${K.timerHTML(H.meta.isecs)}
      <div class="revgrid"><div><div class="skh">Market research</div><p class="lead small">${esc(R.news)}</p>${researchHTML(R)}
        ${R.options ? `<div class="skh" style="margin-top:10px">The cost choice</div>${R.options.map(o => `<div class="tipline"><b>${esc(o.name)}</b> ${esc(o.desc)}</div>`).join("")}` : ""}</div>
      <div><div class="skh">Building bonuses</div>
        <div class="gscores">${st.groups.map((g, i) => `<div><span class="pn">${i + 1}</span><span class="gn">${esc(g.map(p => K.nameOf(H, p)).join(" & "))}</span><b>+${money((res[i] || {}).total || 0)}</b></div>`).join("")}</div>
        <div class="skh" style="margin-top:10px">Right on the first check</div>
        ${K.bars(P.STEPS.map(s => ({ label: P.STEPNAME[s], value: lg[s] || 0, max: st.groups.length, text: `${lg[s] || 0} of ${st.groups.length}` })), { max: st.groups.length })}
        <div class="gprog" id="gp"></div></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="plus">+2 minutes</button><button class="btn" id="close">Close deciding now</button></div>`;
    $("#close").onclick = () => hostCloseDecide();
    $("#plus").onclick = () => plusTime("iEnds", 120);
    K.startTimer(app, H.meta.isecs, st.iEnds, () => setTimeout(hostCloseDecide, 3000));
    K.fit();
  }
  $("#cnt").textContent = `${done} of ${st.groups.length} groups locked in`;
  $("#gp").innerHTML = st.groups.map((g, i) => `<div class="gp ${recs[i] && recs[i].lock ? "done" : ""}"><span class="pn">${i + 1}</span><div class="gpt"><b>${recs[i] && recs[i].lock ? "Locked in" : recs[i] ? "Deciding…" : "Reading…"}</b></div></div>`).join("");
  if (st.groups.length && done >= st.groups.length && !H.iclosing) { H.iclosing = setTimeout(() => { H.iclosing = null; if (H.state.phase === "decide") hostCloseDecide(); }, 2500); }
}
// a group's decision; anything missing falls back to the middle price and Option A, and says so
function decisionOf(R, c) {
  const mid = R.prices[Math.floor((R.prices.length - 1) / 2)];
  const p = c && R.prices.includes(+c.p) ? +c.p : mid;
  const o = R.options ? (c && R.options.some(x => x.id === c.o) ? c.o : R.options[0].id) : null;
  const m = !!(c && c.m);
  return { p, o, m, auto: !(c && c.p != null && (!R.options || c.o) && c.mset) };
}
async function hostCloseDecide() {
  if (H.state.phase !== "decide" || H.closingNow) return; H.closingNow = true; K.stopTick(); clearTimeout(H.pt);
  try { H.players = (await H.N.get(`games/${H.code}/players`)) || H.players; } catch (e) {}
  const st = H.state, r = st.r, R = P.ROUNDS[r], recs = st.groups.map(g => groupRec(g, "dc", r, H.players));
  const dec = recs.map(c => { const d = decisionOf(R, c), q = c && c.q != null ? +c.q : null, qb = q === R.q.a ? P.QBONUS : 0;
    return { ...d, q, qb, profit: P.profit(R, d.o, d.m, d.p), be: P.be(R, d.o, d.m, d.p), cust: P.demand(R, d.m, d.p), sold: P.served(R, d.o, d.m, d.p) }; });
  const before = { ...st.val }, val = { ...st.val };
  st.groups.forEach((g, i) => g.forEach(p => { val[p] = (val[p] || 0) + dec[i].qb + dec[i].profit; }));
  const counts = {}; dec.forEach(d => { const k = (d.o || "") + (d.m ? "M" : "") + d.p; counts[k] = (counts[k] || 0) + 1; });
  const best = P.grid(r)[0];
  const log = (st.log || []).map(x => x.r === r ? { ...x, qRight: dec.filter(d => d.q === R.q.a).length, counts, bestN: dec.filter(d => d.p === best.p && d.o === best.opt && d.m === best.mk).length,
    lossN: dec.filter(d => d.profit < 0).length, avg: dec.length ? Math.round(dec.reduce((t, d) => t + d.profit, 0) / dec.length) : 0 } : x);
  H.closingNow = false;
  hostSet({ ...st, phase: "market", dec, before, val, tot: { ...val }, counts, log, prog: {}, names: K.namesMap(H) });
}
function hostMarket() {
  const st = H.state, r = st.r, R = P.ROUNDS[r], g = P.grid(r), lg = st.log.find(x => x.r === r) || {};
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${r + 1} of 3 · ${R.icon} ${esc(R.name)} · Step 3</div><h2>Market day</h2></div><p>Here's how many customers came at each price, and what every choice earned.</p></div>
    <div class="revgrid"><div>${gridHTML(r, st.counts)}</div>
    <div><div class="mcard up in" style="margin-bottom:10px"><div class="mh"><span>★</span><b>Best call: ${esc(choiceText(R, g[0].opt, g[0].mk, g[0].p))}</b></div><div class="mret">${money(g[0].profit)}</div>
        <p>${num(g[0].sold)} ${esc(R.units)} served vs. a break-even of ${num(g[0].be)}.</p><div class="mcls"><b>${lg.bestN || 0}</b> of ${st.groups.length} groups made this call</div></div>
      <div class="skh">Manager's question</div><div class="tipline"><b>${esc(R.q.q)}</b> ${esc(R.q.o[R.q.a])} <small>${lg.qRight || 0} of ${st.groups.length} groups right</small></div>
      <p class="note">${lg.lossN ? `${plural(lg.lossN, "group")} lost money this month.` : "No group lost money this month."} Class average profit: ${money(lg.avg || 0)}.</p></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">Teachable moment →</button></div>`;
  $("#nx").onclick = () => hostSet({ ...st, phase: "lesson" });
  K.fit();
}
function hostLesson(fromPlayers) {
  const st = H.state, r = st.r, R = P.ROUNDS[r], L = P.LESSONS[r], ids = st.groups.flat(), lg = st.log.find(x => x.r === r) || {};
  const done = ids.filter(p => H.players[p] && H.players[p].rf && H.players[p].rf[r] && H.players[p].rf[r].t).length;
  if (fromPlayers) { const c = $("#rfc"); if (c) c.textContent = `${done} of ${ids.length} students have reflected`; return; }
  const first = lg.first || {}, weak = P.STEPS.map(k => ({ k, n: first[k] || 0 })).sort((a, b) => a.n - b.n)[0], best = P.grid(r)[0];
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${r + 1} of 3 · ${R.icon} ${esc(R.name)} · Teachable moment</div><h2>${esc(L.big)}</h2></div></div>
    <div class="revgrid lesson"><div>
      <p class="lead">${esc(L.sub)}</p>
      <div class="skh">Break-even vs. customers</div><div class="gscroll">${gridHTML(r)}
      </div><div class="remember"><b>Remember</b>${esc(L.remember)}</div>
    </div><div>
      <div class="skh">How the class did</div>
      <div class="cstats">
        <div><span>Class average profit</span><b class="${(lg.avg || 0) >= 0 ? "pos" : "neg"}">${money(lg.avg || 0)}</b></div>
        <div><span>Best possible</span><b class="pos">${money(best.profit)}</b></div>
        <div><span>Groups that made the best call</span><b>${lg.bestN || 0} of ${st.groups.length}</b></div>
        <div><span>Groups that lost money</span><b class="${lg.lossN ? "neg" : ""}">${lg.lossN || 0}</b></div>
        <div class="wide"><span>Toughest build step this round</span><b>${esc(P.STEPNAME[weak.k])}</b><small>${weak.n} of ${st.groups.length} groups right on the first check</small></div>
      </div>
      <div class="skh" style="margin-top:12px">Reflect (on every device)</div>
      <div class="prompt">${esc(L.prompt)}</div>
      <p class="note">Students see this checklist and two examples: ${esc(P.STRONG.join(" · "))}.</p>
      <p class="note" id="rfc">${done} of ${ids.length} students have reflected</p>
      <div id="rfshow"></div>
      <div class="row"><button class="btn" id="show">Show 3 reflections (no names)</button></div>
    </div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">Standings →</button></div>`;
  $("#show").onclick = () => {
    const rs = K.shuffle(ids.map(p => H.players[p] && H.players[p].rf && H.players[p].rf[r] && H.players[p].rf[r].t).filter(Boolean)).slice(0, 3);
    $("#rfshow").innerHTML = rs.length ? rs.map(t => `<div class="rfq">“${esc(t)}”</div>`).join("") : `<p class="note">No reflections yet.</p>`;
  };
  $("#nx").onclick = () => hostSet({ ...st, phase: "results" });
  K.fit();
}
const TALK = [
  ["Why did the ads help at $9 but hurt at $10?", "The grand-opening sign cost $1,200. Why doesn't it belong in this month's break-even?"],
  ["Salary had the bigger contribution margin. Why did it still lose this month?", "How many manicures would have made salary the better plan?"],
  ["Why was the most profitable choice the one with the FEWEST customers served?", "When would the second course be worth it?", "Which decision this game was the hardest? Why?"]
];
function hostResults() {
  const st = H.state, last = st.r >= 2, list = K.standings(st).slice(0, 10), R = P.ROUNDS[st.r];
  const gi = st.groups.map((g, i) => ({ i, p: st.dec[i].profit })).sort((a, b) => b.p - a.p)[0];
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · ${R.icon} ${esc(R.name)}</div><h2>Standings</h2></div>
    <p>${last ? "That was the last month. The money is final." : `Next: Mix #${st.r + 1}. New groups for ${esc(RN(st.r + 1))}.`}</p></div>
    <div class="revgrid"><div><div class="skh">Leaderboard</div><div class="lbx">${list.map((x, i) => { const ch = x.s - (st.before[x.p] ?? x.s);
      return `<div><span class="r">${i + 1}</span><span class="n">${esc(K.nameOf(H, x.p))}</span><em class="${ch < 0 ? "neg" : ""}">${ch >= 0 ? "+" : "−"}${money(Math.abs(ch))}</em><b>${money(x.s)}</b></div>`; }).join("")}</div></div>
      <div>${gi ? `<div class="skh">Most profitable group this month</div><div class="perfect small"><div class="ph"><span class="star">★</span>${esc(st.groups[gi.i].map(p => K.nameOf(H, p)).join(" & "))}<em>${money(gi.p)}</em></div>
        <p>${esc(choiceText(R, st.dec[gi.i].o, st.dec[gi.i].m, st.dec[gi.i].p))}</p></div>` : ""}
        <div class="skh" style="margin-top:10px">Talk about it</div><ol class="debrief">${TALK[st.r].map(x => `<li>${esc(x)}</li>`).join("")}</ol></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">${last ? "Final results →" : `Mix the groups: ${esc(RN(st.r + 1))} →`}</button></div>`;
  $("#nx").onclick = () => {
    if (last) return hostSet({ ...st, phase: "end" });
    const ids = K.activeIds(H), val = { ...st.val }; ids.forEach(p => { if (val[p] == null) val[p] = 0; });
    hostSet({ phase: "seat", r: st.r + 1, groups: K.groupUp(ids, st.hist || {}, H.meta.size), hist: st.hist, val, tot: { ...val }, log: st.log, names: K.namesMap(H) });
  };
  K.fit();
}
function hostEnd() {
  if (H.rq === "end") return; H.rq = "end";
  K.finale(H, "Break-Even Boss · Final", "Top 5 Bosses", classResults, hostErase, () => { cleanupHost(); home(); });
  app.querySelectorAll(".finale .pts, .finale .row45 .s").forEach(el => { const t = el.textContent; el.textContent = (t.startsWith("-") || t.startsWith("−") ? "−$" + t.replace(/^[-−]/, "") : "$" + t); });
}
function classResults() {
  document.body.classList.remove("finale-on");
  const st = H.state, list = K.standings(st), log = (st.log || []).slice().sort((a, b) => a.r - b.r);
  const stepRate = s => { let a = 0, n = 0; log.forEach(x => { a += (x.first || {})[s] || 0; n += x.n; }); return { a, n }; };
  const rows = P.STEPS.map(s => { const { a, n } = stepRate(s), p = n ? a / n : 0;
    return `<div class="skr"><span>${esc(P.STEPNAME[s])}</span><div class="bar"><i class="${p >= .7 ? "" : p >= .4 ? "mid" : "lo"}" style="width:${Math.max(4, p * 100)}%"></i></div><em>${a} of ${n} groups</em></div>`; }).join("");
  const worst = P.STEPS.map(s => ({ s, ...stepRate(s) })).filter(x => x.n).sort((x, y) => x.a / x.n - y.a / y.n)[0];
  app.innerHTML = `<div class="rep"><h2>Class results</h2><div class="endgrid">
    <div class="skills"><div class="skh">Running the numbers: right on the first check</div>${rows}
      ${worst ? `<p class="note">Reteach first: <b>${esc(P.STEPNAME[worst.s])}</b>.</p>` : ""}
      <div class="skh" style="margin-top:10px">Decisions</div>${log.map(x => { const R = P.ROUNDS[x.r], b = P.grid(x.r)[0];
        return `<div class="tipline"><b>${R.icon} ${esc(R.name)}:</b> ${x.bestN || 0} of ${x.n} groups made the best call (${esc(choiceText(R, b.opt, b.mk, b.p))}). ${x.lossN ? plural(x.lossN, "group") + " lost money." : ""} <small>Manager's question: ${x.qRight || 0} of ${x.n} right</small></div>`; }).join("")}
      <div class="skh" style="margin-top:10px">Debrief</div>
      <ol class="debrief"><li>Ads, salaries, and a second course are all fixed costs. When is adding a fixed cost a good bet?</li><li>Why should you check break-even against the LOW end of the research range?</li><li>Why doesn't a cost paid last year belong in this month's decision?</li><li>Glow Mini Golf made the most money serving the fewest players. How?</li></ol></div>
    <div class="skills"><div class="skh">Final totals</div><ol class="stand">${list.map(x => `<li><span>${esc(K.nameOf(H, x.p))}</span><em>${money(x.s)}</em></li>`).join("")}</ol></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="pod">Back to Top 5</button><button class="btn" id="rfv">Reflections</button><button class="btn" id="csv">Download CSV (with reflections)</button><button class="btn" id="erase">Erase game</button></div></div>`;
  $("#pod").onclick = () => { H.rq = null; hostEnd(); }; $("#erase").onclick = hostErase;
  $("#rfv").onclick = () => reflectionsView(list);
  $("#csv").onclick = () => { const rf = (p, r) => ((H.players[p] || {}).rf || {})[r] ? H.players[p].rf[r].t : "";
    const rowsC = [["Rank", "Name", "Final total", ...P.ROUNDS.map(R => "Reflection: " + R.name)], ...list.map((x, i) => [i + 1, K.nameOf(H, x.p), x.s, rf(x.p, 0), rf(x.p, 1), rf(x.p, 2)])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rowsC.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `break-even-boss-${H.code}.csv`; a.click(); };
  K.fit();
}
function reflectionsView(list) {
  const rf = (p, r) => (((H.players[p] || {}).rf || {})[r] || {}).t || "";
  const ppl = list.map(x => x.p).sort((a, b) => K.nameOf(H, a).localeCompare(K.nameOf(H, b)));
  const box = document.createElement("div"); box.className = "overlay";
  box.innerHTML = `<div class="ovin"><div class="row"><div class="kick">Break-Even Boss · Reflections for grading</div><span style="flex:1"></span><button class="btn" id="pr">Print</button><button class="btn" id="ovx">Close</button></div>
    <table class="rftab"><thead><tr><th>Name</th>${P.ROUNDS.map(R => `<th>${esc(R.name)}</th>`).join("")}<th>Done</th></tr></thead><tbody>
    ${ppl.map(p => { const n = [0, 1, 2].filter(r => rf(p, r)).length; return `<tr><td><b>${esc(K.nameOf(H, p))}</b></td>${[0, 1, 2].map(r => `<td>${rf(p, r) ? esc(rf(p, r)) : "<em>missing</em>"}</td>`).join("")}<td class="n">${n}/3</td></tr>`; }).join("")}</tbody></table></div>`;
  document.body.appendChild(box);
  box.querySelector("#ovx").onclick = () => box.remove();
  box.querySelector("#pr").onclick = () => { document.body.classList.add("printrf"); window.print(); setTimeout(() => document.body.classList.remove("printrf"), 500); };
}
function cleanupHost() { K.stopTick(); if (H && H.off) H.off(); }
async function hostErase() { if (!H) return home(); cleanupHost(); try { await H.N.remove("games/" + H.code); } catch (e) {} H = null; home(); }

/* ============================================================ STUDENT */
let ME = null;
const SESS = K.sess("bbossSession");
async function stuStart() {
  const N = await K.net("bbossMock").catch(() => null); if (!N) return K.needSetup(hdr());
  K.joinForm({ N, game: GAME, title: "Break-Even Boss", sessKey: "bbossSession", hdr: hdr(), onJoined: ctx => {
    if (ME && ME.off) ME.off();
    ME = { N, ...ctx, bk: { ...((ctx.rec && ctx.rec.bk) || {}) }, dc: { ...((ctx.rec && ctx.rec.dc) || {}) }, rf: { ...((ctx.rec && ctx.rec.rf) || {}) }, st: null, rq: null, draft: {} };
    ME.off = N.on(`games/${ctx.code}/state`, s => { if (!ME) return; if (!s) return gameGone(); ME.st = s; stuRender(); });
  } });
  if (!ME) app.insertAdjacentHTML("beforeend", `<div class="panel"><h2>No class game right now?</h2><p>Play the same three businesses on your own, at your own pace.</p><a class="btn" style="text-decoration:none" href="/break-even-boss/solo">Play on my own</a></div>`);
}
function gameGone() { K.stopTick(); if (ME && ME.off) ME.off(); ME = null; SESS.clear();
  app.innerHTML = `<div class="wait"><h2>The game has ended</h2><p>Your teacher closed this game.</p><button class="btn main" id="h">OK</button></div>`; $("#h").onclick = home; }
const myVal = st => (st.val && st.val[ME.pid]) ?? 0;
const mateNames = st => { const g = st.groups[K.groupOf(st, ME.pid)] || []; return g.filter(p => p !== ME.pid).map(p => (st.names || {})[p] || "a teammate"); };
function stuRender() {
  const M = ME, st = M.st; if (!st) return;
  const gi = st.groups ? K.groupOf(st, M.pid) : -1, inPlay = gi >= 0 || ["lobby", "intro", "end"].includes(st.phase);
  const key = st.phase + "|" + st.r + "|" + (st.phase === "seat" ? JSON.stringify(st.groups) : "") + (st.phase === "build" ? st.endsAt : "") + (st.phase === "decide" ? st.iEnds : "");
  if (key === M.rq) { if (st.phase === "build" || st.phase === "decide") syncGroup(); return; }
  const same = M.rq && M.rq.split("|").slice(0, 2).join("|") === st.phase + "|" + st.r;
  M.rq = key;
  if (st.phase === "lobby" || st.phase === "intro") {
    K.stopTick();
    app.innerHTML = `<div class="wait"><h2>You're in, ${esc(M.name)}!</h2><p>${st.phase === "intro" ? "Watch the board for the quick intro." : "Watch the board. Your teacher will put everyone in groups."}</p><div class="big">$0</div><p>your starting total</p></div>${cheatHTML()}`;
    return;
  }
  if (st.phase === "end") return stuEnd();
  if (!inPlay) { K.stopTick(); app.innerHTML = `<div class="wait"><h2>You're in, ${esc(M.name)}</h2><p>This round already started. You'll join a group next round.</p><div class="big">${money(myVal(st))}</div><p>your total</p></div>`; return; }
  if (st.phase === "seat") {
    K.stopTick(); const mates = mateNames(st), R = P.ROUNDS[st.r];
    app.innerHTML = `<div class="wait seat"><div class="kick">Round ${st.r + 1} of 3 · ${R.icon} ${esc(R.name)}</div><p>${st.r === 0 ? "Your group" : `Mix #${st.r}: your new group`}</p>
      <div class="tablebig mate">${mates.length ? esc(andList(mates)) : "Solo"}</div><p>Find them and sit together. One device is enough, but anyone can tap.</p><div class="tot">Your total: ${money(myVal(st))}</div></div>`;
    return;
  }
  if (st.phase === "build") { M.rec = merged("bk"); return drawBuild(!same); }
  if (st.phase === "decide") { M.rec = merged("dc"); return drawDecide(!same); }
  if (st.phase === "market") return stuMarket();
  if (st.phase === "lesson") return stuLesson();
  if (st.phase === "results") return stuResults();
}
function merged(field) {
  const st = ME.st, gi = K.groupOf(st, ME.pid), mine = ME[field][st.r] || null, grp = st.prog && st.prog[gi];
  if (grp && (!mine || (grp.at || 0) > (mine.at || 0))) return JSON.parse(JSON.stringify(grp));
  return mine ? JSON.parse(JSON.stringify(mine)) : {};
}
function syncGroup() {
  const field = ME.st.phase === "build" ? "bk" : "dc", p = merged(field);
  if ((p.at || 0) > ((ME.rec && ME.rec.at) || 0)) {
    if (field === "bk") Object.keys(p.v || {}).forEach(s => { if (JSON.stringify((p.v || {})[s]) !== JSON.stringify(((ME.rec || {}).v || {})[s])) Object.keys(ME.draft).forEach(k => { if (k.startsWith(ME.st.r + "|" + s + "|")) delete ME.draft[k]; }); });
    ME.rec = p; field === "bk" ? drawBuild(false) : drawDecide(false);
  }
}
function save(field, rec) {
  const r = ME.st.r; rec.at = Date.now(); ME.rec = rec; ME[field][r] = rec;
  ME.N.update(`games/${ME.code}/players/${ME.pid}`, { [field + "/" + r]: rec }).catch(() => {});
}
function redraw(html, fresh) {
  const a = document.activeElement, id = a && a.id, sel = a && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null, y = window.scrollY;
  app.innerHTML = html;
  if (!fresh) window.scrollTo(0, y);
  if (id) { const el = document.getElementById(id); if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
}
const clone = o => JSON.parse(JSON.stringify(o));
function shuffleSeeded(a, seed) { a = a.slice(); let s = seed || 1; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---- Step 1: run the numbers ---- */
const STEPHELP = {
  costs: "Monthly fixed: weekly costs × 4, and leave out optional costs and anything paid last year. Variable per unit: per dozen ÷ 12, and a % fee × the price. Contribution margin = price − variable cost per unit.",
  be: "Break-even = total fixed costs ÷ contribution margin. Always round UP.",
  target: "Use what you've built. Read the question carefully: this one is different every round."
};
function drawBuild(fresh) {
  const M = ME, st = M.st, r = st.r, R = P.ROUNDS[r], rec = M.rec || {};
  ["ok", "ch", "sh", "v", "wr", "sort", "hint"].forEach(k => rec[k] = rec[k] || {});
  const mates = mateNames(st);
  const order = shuffleSeeded(R.costs.map((c, i) => i), (M.code | 0) + r * 7 + 3);
  const stepHead = (s, i) => { const ch = rec.ch[s] || 0, ok = rec.ok[s], sh = rec.sh[s];
    const tag = ok ? (sh ? `<em class="shown">Answer shown · +$0</em>` : `<em class="okk">✓ +${money(P.bonusFor(true, ch, false))}</em>`) : ch ? `<em>${ch} of 3 checks used</em>` : `<em>${money(P.BONUS[0])} if right on the first check</em>`;
    return `<div class="step"><span>${i + 1}</span>${esc(P.STEPNAME[s])}${tag}</div>`; };
  let html = `<div class="kick">Round ${r + 1} of 3${mates.length ? ` · with ${esc(andList(mates))}` : ""}</div>${K.timerHTML(M.meta.bsecs)}
    <div class="case"><div class="chead"><div><div class="kind">Your business this month</div><h2>${R.icon} ${esc(R.name)}</h2></div><div class="mine">Your total<b>${money(myVal(st))}</b></div></div>
    <div class="cbody one"><div class="cline sit"><b>${esc(R.what)}</b>${esc(R.news)}</div></div></div>${cheatHTML()}`;
  // 1. sort
  html += stepHead("sort", 0);
  const wrongSort = new Set(rec.wr.sort || []);
  html += `<p class="note">Variable = changes with every ${esc(R.unit)}. Fixed = paid every month (optional ones count as fixed too). Neither = not a monthly cost at all.</p>
    <div class="sortlist">${order.map(i => { const c = R.costs[i], v = rec.sort[i], bad = !rec.ok.sort && wrongSort.has(String(i));
      return `<div class="srow ${bad ? "bad" : ""} ${rec.ok.sort ? "done" : ""}"><span class="sn">${esc(c.n)}</span><span class="sa">${esc(P.costAmt(c))}<small> ${esc(P.costPer(c))}</small></span>
        <div class="sbtn vf three">${[["v", "Variable"], ["f", "Fixed"], ["x", "Neither"]].map(([h, t]) => `<button data-sort="${i}" data-h="${h}" class="${v === h ? "on" : ""}" ${rec.ok.sort ? "disabled" : ""}>${t}</button>`).join("")}</div></div>`; }).join("")}</div>
    ${checkBar("sort", rec)}`;
  if (rec.ok.sort) html += calcForm("costs", 1, rec, R);
  if (rec.ok.costs) html += calcForm("be", 2, rec, R);
  if (rec.ok.be) html += calcForm("target", 3, rec, R);
  if (rec.ok.target) html += `<div class="fb"><b>Numbers done</b>Your group earned ${money(P.STEPS.reduce((s, x) => s + P.bonusFor(true, rec.ch[x] || 0, rec.sh[x]), 0))} each. Keep your break-even numbers handy: you'll need them to decide. Watch the board.</div>`;
  redraw(`<div class="qwrap play">${html}</div>`, fresh);
  K.startTimer(app, M.meta.bsecs, st.endsAt);
  app.querySelectorAll("[data-sort]").forEach(btn => btn.onclick = () => { const nr = clone(rec); nr.sort[btn.dataset.sort] = btn.dataset.h; save("bk", nr); drawBuild(false); });
  app.querySelectorAll("input[data-f]").forEach(inp => inp.oninput = () => { M.draft[inp.dataset.key] = inp.value; });
  app.querySelectorAll("[data-check]").forEach(btn => btn.onclick = () => doCheck(btn.dataset.check));
  app.querySelectorAll("[data-show]").forEach(btn => btn.onclick = () => doShow(btn.dataset.show));
}
function checkBar(s, rec) {
  if (rec.ok[s]) return "";
  const ch = rec.ch[s] || 0, wr = rec.wr[s];
  const msg = ch && wr ? (s === "sort" ? `${plural(wr.length, "cost")} in the wrong place (in red). Fix and check again.` : `${plural(wr.length, "answer")} not right yet (in red).`) : "";
  return `<div class="row checkbar">${ch < 3 ? `<button class="btn main" data-check="${s}">Check</button>` : `<button class="btn main" data-show="${s}">Show the answer</button>`}<span class="note ${ch ? "badtxt" : ""}">${msg}${ch >= 3 ? " Out of checks. Show the answer to keep going." : ""}</span></div>`;
}
function calcForm(s, i, rec, R) {
  const M = ME, r = M.st.r, wr = new Set(rec.ok[s] ? [] : (rec.wr[s] || [])), hints = rec.hint[s] || {}, done = rec.ok[s];
  const stepHead = (s, i) => { const ch = rec.ch[s] || 0, ok = rec.ok[s], sh = rec.sh[s];
    const tag = ok ? (sh ? `<em class="shown">Answer shown · +$0</em>` : `<em class="okk">✓ +${money(P.bonusFor(true, ch, false))}</em>`) : ch ? `<em>${ch} of 3 checks used</em>` : `<em>${money(P.BONUS[0])} if right on the first check</em>`;
    return `<div class="step"><span>${i + 1}</span>${esc(P.STEPNAME[s])}${tag}</div>`; };
  const ref = s === "costs" ? costTable(R, { kind: true }) : "";
  const inp = ([f, label]) => { const key = `${r}|${s}|${f}`, saved = (rec.v[s] || {})[f] ?? "", val = done ? saved : (M.draft[key] ?? saved);
    return `<div class="sl in ${wr.has(f) ? "bad" : ""}"><span>${esc(label)}</span><input id="f-${s}-${f}" data-f="${f}" data-key="${key}" inputmode="decimal" autocomplete="off" value="${esc(val)}" ${done ? "disabled" : ""} placeholder="${(R.steps[s].find(x => x[0] === f) || [])[2] || "#"}"></div>${hints[f] && !done ? `<div class="hint">${esc(hints[f])}</div>` : ""}`; };
  return stepHead(s, i) + `<p class="note">${esc(STEPHELP[s])}</p>${ref}<div class="paper work calc">${R.steps[s].map(inp).join("")}</div>${checkBar(s, rec)}`;
}
function doCheck(s) {
  const M = ME, st = M.st, r = st.r, R = P.ROUNDS[r], rec = clone(M.rec || {});
  ["ok", "ch", "sh", "v", "wr", "sort", "hint"].forEach(k => rec[k] = rec[k] || {});
  rec.ch[s] = (rec.ch[s] || 0) + 1;
  if (s === "sort") { const res = P.checkStep(r, "sort", rec.sort); rec.wr.sort = res.wrong; if (res.ok) rec.ok.sort = true; }
  else {
    const vals = {}; R.steps[s].forEach(([k]) => { const el = document.getElementById(`f-${s}-${k}`); vals[k] = el ? el.value.trim() : ""; });
    rec.v[s] = vals; const res = P.checkStep(r, s, vals); rec.wr[s] = res.wrong; rec.hint[s] = res.hints; if (res.ok) rec.ok[s] = true;
  }
  K.beep(rec.ok[s] ? 880 : 220, .08);
  save("bk", rec); drawBuild(false);
  if (rec.ok[s]) setTimeout(() => { const steps = app.querySelectorAll(".step"); const el = steps[P.STEPS.indexOf(s) + 1]; if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
}
function doShow(s) {
  const M = ME, r = M.st.r, R = P.ROUNDS[r], rec = clone(M.rec || {});
  ["ok", "ch", "sh", "v", "wr", "sort", "hint"].forEach(k => rec[k] = rec[k] || {});
  rec.sh[s] = true; rec.ok[s] = true;
  if (s === "sort") R.costs.forEach((c, i) => rec.sort[i] = c.k);
  else { const v = {}; R.steps[s].forEach(([k]) => v[k] = String(P.ANS[r][k])); rec.v[s] = v; }
  save("bk", rec); drawBuild(false);
}

/* ---- Step 2: decide ---- */
function drawDecide(fresh) {
  const M = ME, st = M.st, r = st.r, R = P.ROUNDS[r], rec = M.rec || {}, gi = K.groupOf(st, M.pid);
  const bonus = ((st.bres || [])[gi] || {}).total || 0, mine = (M.bk[r] && M.bk[r].v) || ((st.prog || {})[gi] || {}).v || {};
  const ready = rec.p != null && (!R.options || rec.o) && rec.mset;
  const myNums = ["be", "target"].flatMap(s => R.steps[s].map(([k, n]) => ({ n, v: (mine[s] || {})[k] }))).filter(x => x.v);
  let html = `<div class="kick">Round ${r + 1} of 3 · ${R.icon} ${esc(R.name)} · Make the call</div>${K.timerHTML(M.meta.isecs)}
    <div class="banner"><span>Your total</span><b>${money(myVal(st))}</b><small>${bonus ? `includes +${money(bonus)} from running the numbers` : "no building bonus this round"}</small></div>
    <div class="step"><span>1</span>Read the market research</div>
    <div class="packet"><div class="news"><b>${esc(R.what)}</b> ${esc(R.news)}</div>${researchHTML(R)}
      ${myNums.length ? `<div class="mynums"><b>Your group's numbers:</b> ${myNums.map(x => `${esc(x.n)}: <b>${esc(x.v)}</b>`).join(" · ")}</div>` : ""}
      <p class="note">Check each price's break-even against the LOW end of its range. Profit = contribution margin × customers served − fixed costs.</p></div>
    <div class="step"><span>2</span>Manager's question <em>${money(P.QBONUS)}</em></div>
    <div class="aq"><p>${esc(R.q.q)}</p><div class="sopts">${R.q.o.map((o, k) => `<button class="sopt ${rec.q === k ? "on" : ""} ${rec.q != null && k === R.q.a ? "right" : ""}" data-q="${k}" ${rec.q != null ? "disabled" : ""}><b>${esc(o)}</b></button>`).join("")}</div>
      ${rec.q != null ? `<div class="fb ${rec.q === R.q.a ? "" : "no"}"><b>${rec.q === R.q.a ? `Right! +${money(P.QBONUS)}` : "Not this time"}</b>${esc(R.q.why)}</div>` : ""}</div>
    <div class="step"><span>3</span>Make the call</div>
    ${R.options ? `<p class="note">Pick a cost plan:</p><div class="opts2">${R.options.map(o => `<button class="ocard ${rec.o === o.id ? "on" : ""}" data-o="${o.id}" ${rec.lock ? "disabled" : ""}><b>${esc(o.name)}</b><span>${esc(o.desc)}</span></button>`).join("")}</div>` : ""}
    <p class="note">${esc(R.mkt.name)}? (${money(R.mkt.cost)} a month, about ${Math.round(R.mkt.lift * 100)}% more customers)</p>
    <div class="opts2">${[[false, "No " + R.mkt.name.toLowerCase(), "Keep fixed costs lower."], [true, "Buy " + R.mkt.name.toLowerCase(), `+${money(R.mkt.cost)} fixed, about ${Math.round(R.mkt.lift * 100)}% more customers.`]].map(([v, t, d]) => `<button class="ocard ${rec.mset && !!rec.m === v ? "on" : ""}" data-m="${v ? 1 : 0}" ${rec.lock ? "disabled" : ""}><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div>
    <p class="note">Pick a price for the month:</p>
    <div class="prices">${R.prices.map(p => `<button class="pbtn ${+rec.p === p ? "on" : ""}" data-p="${p}" ${rec.lock ? "disabled" : ""}>$${p}</button>`).join("")}</div>
    <div class="buybar"><span>${ready ? `Your call: <b>${esc(choiceText(R, rec.o, !!rec.m, +rec.p))}</b>` : "Make all " + (R.options ? "three" : "two") + " choices"}</span>
      ${rec.lock ? `<span class="okk">✓ Locked in</span><button class="btn" id="unlock">Change it</button>` : `<button class="btn main" id="lock" ${ready ? "" : "disabled"}>Lock in our call</button>`}</div>`;
  redraw(`<div class="qwrap play">${html}</div>`, fresh);
  K.startTimer(app, M.meta.isecs, st.iEnds);
  app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const nr = clone(rec); nr.q = +b.dataset.q; K.beep(nr.q === R.q.a ? 880 : 220, .08); save("dc", nr); drawDecide(false); });
  app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const nr = clone(rec); nr.o = b.dataset.o; save("dc", nr); drawDecide(false); });
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const nr = clone(rec); nr.p = +b.dataset.p; save("dc", nr); drawDecide(false); });
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const nr = clone(rec); nr.m = b.dataset.m === "1"; nr.mset = true; save("dc", nr); drawDecide(false); });
  if ($("#lock")) $("#lock").onclick = () => { const nr = clone(rec); nr.lock = true; K.beep(660, .06); save("dc", nr); drawDecide(false); };
  if ($("#unlock")) $("#unlock").onclick = () => { const nr = clone(rec); nr.lock = false; save("dc", nr); drawDecide(false); };
}

/* ---- Step 3: market day, teachable moment, standings ---- */
function stuMarket() {
  K.stopTick();
  const st = ME.st, r = st.r, R = P.ROUNDS[r], gi = K.groupOf(st, ME.pid), d = (st.dec || [])[gi];
  if (!d) { app.innerHTML = `<div class="wait"><h2>Market day</h2><p>Watch the board.</p></div>`; return; }
  const best = P.grid(r)[0];
  app.innerHTML = `<div class="qwrap"><div class="kick">${R.icon} ${esc(R.name)} · Market day</div>
    <div class="banner ${d.profit >= 0 ? "up" : "dn"}"><span>Your group's profit</span><b>${money(d.profit)}</b><small>${esc(choiceText(R, d.o, d.m, d.p))}${d.auto ? " (not every choice was made, so the game filled in the rest)" : ""}</small></div>
    <div class="mystats">
      <div><span>Customers served</span><b>${num(d.sold)}</b><small>${d.sold < d.cust ? `${num(d.cust)} wanted in, but you were full` : esc(R.units)}</small></div>
      <div><span>Your break-even</span><b>${num(d.be)}</b><small>${d.sold >= d.be ? `beat it by ${num(d.sold - d.be)}` : `missed it by ${num(d.be - d.sold)}`}</small></div>
      <div><span>Best call</span><b>${money(best.profit)}</b><small>${esc(choiceText(R, best.opt, best.mk, best.p))}</small></div>
    </div>
    <div class="banner"><span>Your total</span><b>${money(myVal(st))}</b><small>${d.qb ? `includes +${money(d.qb)} for the manager's question` : ""}</small></div></div>`;
}
function stuLesson() {
  K.stopTick();
  const M = ME, st = M.st, r = st.r, R = P.ROUNDS[r], L = P.LESSONS[r], gi = K.groupOf(st, M.pid), d = (st.dec || [])[gi] || {};
  const bres = (st.bres || [])[gi] || {}, lg = st.log.find(x => x.r === r) || {}, g = P.grid(r), best = g[0];
  const firstTry = P.STEPS.filter(k => bres[k] && bres[k].ok && bres[k].ch === 1 && !bres[k].sh), missed = P.STEPS.filter(k => !firstTry.includes(k));
  const rank = g.findIndex(x => x.p === d.p && x.opt === (d.o || null) && x.mk === !!d.m) + 1;
  const full = d.sold < d.cust ? ` (${num(d.cust)} wanted in, but you only had room for ${num(d.sold)})` : "";
  let read;
  if (rank === 1) read = `Best call of the month. You served ${num(d.sold)} ${R.units}${full}, ${num(d.sold - d.be)} more than your break-even of ${num(d.be)}, and each one past break-even added ${money(P.cm(R, d.o, d.p))} of profit.`;
  else if (d.profit < 0) read = `You lost ${money(-d.profit)}. You served ${num(d.sold)} ${R.units}${full}, but you needed ${num(d.be)} to break even. The best call, ${choiceText(R, best.opt, best.mk, best.p)}, broke even at ${num(best.be)} and earned ${money(best.profit)}.`;
  else read = `You made ${money(d.profit)}: ${num(d.sold)} ${R.units} served${full} vs. a break-even of ${num(d.be)}. The best call, ${choiceText(R, best.opt, best.mk, best.p)}, earned ${money(best.profit)} (${num(best.sold)} served vs. a break-even of ${num(best.be)}).`;
  const saved = M.rf[r] && M.rf[r].t, draft = M.rfDraft && M.rfDraft[r] != null ? M.rfDraft[r] : (saved || "");
  app.innerHTML = `<div class="qwrap"><div class="kick">${R.icon} ${esc(R.name)} · Teachable moment</div><h2 class="lbig">${esc(L.big)}</h2>
    <div class="step"><span>1</span>How your group did</div>
    <div class="mystats">
      <div><span>Your profit</span><b class="${(d.profit || 0) >= 0 ? "pos" : "neg"}">${money(d.profit || 0)}</b><small>class ${money(lg.avg || 0)} · best ${money(best.profit)}</small></div>
      <div><span>Right on 1st check</span><b>${firstTry.length} of 4</b><small>${missed.length ? "Review: " + esc(missed.map(k => P.STEPNAME[k]).join(", ")) : "Perfect numbers!"}</small></div>
      <div><span>Manager's question</span><b>${d.q === R.q.a ? "Right" : "Missed"}</b><small>${esc(R.q.o[R.q.a])}</small></div>
    </div>
    <div class="fb ${(d.profit || 0) < 0 ? "no" : ""}"><b>Your call: ${esc(choiceText(R, d.o, !!d.m, d.p))}</b>${esc(read)}</div>
    <div class="remember"><b>Remember</b>${esc(L.remember)}</div>
    <div class="step"><span>2</span>Reflect</div>
    <p class="prompt">${esc(L.prompt)}</p>
    <div class="strong"><b>A strong reflection:</b><ul>${P.STRONG.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <details class="exs" open><summary>Two examples to work from</summary>${L.examples.map((x, k) => `<div class="ex"><span>Example ${"AB"[k]}</span>${esc(x)}</div>`).join("")}<p class="note">Use your own group's choices and numbers. Don't copy these.</p></details>
    <textarea class="field rf" id="rf" maxlength="400" rows="4" placeholder="Two or three sentences about YOUR group's choices.">${esc(draft)}</textarea>
    <div class="row"><button class="btn main" id="sv">${saved ? "Update my reflection" : "Save my reflection"}</button><span class="okk" id="ok">${saved ? "✓ Saved" : ""}</span></div></div>`;
  $("#rf").oninput = e => { M.rfDraft = M.rfDraft || {}; M.rfDraft[r] = e.target.value; $("#ok").textContent = ""; };
  $("#sv").onclick = () => { const t = $("#rf").value.trim(); if (t.length < 60) { $("#ok").textContent = "Write a little more first: two or three sentences."; return; }
    M.rf[r] = { t, at: Date.now() }; M.N.update(`games/${M.code}/players/${M.pid}`, { ["rf/" + r]: M.rf[r] }).catch(() => {});
    $("#ok").textContent = "✓ Saved"; $("#sv").textContent = "Update my reflection"; K.beep(660, .06); };
}
function stuResults() {
  K.stopTick();
  const st = ME.st, list = K.standings(st), rank = list.findIndex(x => x.p === ME.pid) + 1;
  app.innerHTML = `<div class="wait"><div class="kick">${esc(RN(st.r))} · Standings</div><h2>${rank ? ord(rank) + " place" : "Nice work"}</h2>
    <div class="big">${money(myVal(st))}</div><p>${st.r < 2 ? "Watch the board. The groups are about to get mixed." : "That was the last month."}</p></div>`;
}
function stuEnd() {
  K.stopTick();
  const st = ME.st, list = K.standings(st), rank = list.findIndex(x => x.p === ME.pid) + 1;
  app.innerHTML = `<div class="wait"><div class="kick">Break-Even Boss · Final</div><h2>${rank ? ord(rank) + " of " + list.length : "Game over"}</h2>
    <div class="big">${money(myVal(st))}</div><p>your total from three months of running businesses</p></div>`;
}

home();
