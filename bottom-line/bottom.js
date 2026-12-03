/* Bottom Line: Intro to Accounting. A live class game for the Accounting unit.
   Optional intro lesson on the projector, then three investing rounds (Seed Round, Series A, Series B).
   Each round:
     1. Build: each group gets one company's accounts. Sort them onto the right statement, then build the
        Income Statement, the Statement of Retained Earnings, and the Balance Sheet. Fewer checks = more cash.
     2. Invest: read all four companies' statements, answer two analyst questions, and split the money.
     3. Market day: each company's stock moves on what its books showed. Portfolios update.
   Groups of 3 (or 2) are made at the start and mixed again after Round 1 and after Round 2, with as few
   repeat partners as possible. Each student owns their own portfolio, so their money follows them to new groups.
   Same plumbing as Shift Manager: the teacher screen does all scoring and writes the shared state, students
   only write their own record, and each group's work syncs to every device in the group.
   Storage: /api/live (codes under ibl:), game type "bline", kept 14 days so a class can finish another day. */
"use strict";
const B = window.BOOKS, K = window.KIT;
const { $, esc, num, ord, plural, andList, ROLE } = K;
const app = $("#app");
const GAME = "bline";
const PATH = "/bottom-line/";
const money = n => (n < 0 ? "−$" : "$") + num(Math.abs(n));
const acct = n => n < 0 ? `(${num(Math.abs(n))})` : num(n); // statement style: losses in parentheses
const pct = (x, d = 0) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x * 100).toFixed(d) + "%";
const co = id => B.byId[id];
const RN = r => B.ROUNDS[r].name;

const hdr = () => `<h1 class="title">Bottom <span>Line.</span></h1>
  <p class="lede">${ROLE === "teacher"
    ? "Teacher screen for the projector. Teach the quick intro, then groups build a company's Income Statement, Statement of Retained Earnings, and Balance Sheet, read all four companies' books, and invest. Three investing rounds. Groups get mixed after Round 1 and again after Round 2."
    : "Join with your first name. Your group builds a company's three financial statements, then reads the books of all four companies and decides where to invest. Three investing rounds, new groups twice. Your portfolio is yours and follows you to every group."}</p>`;

/* ---------------- shared pieces ---------------- */
function cheatHTML() {
  return `<details class="cheat"><summary>Cheat sheet</summary><div class="cheatbody">
    <div><b>Income Statement</b>Revenue − Expenses = Net Income<small>Revenue and expense accounts</small></div>
    <div><b>Retained Earnings Statement</b>Beginning RE + Net Income − Dividends = Ending RE<small>Retained Earnings (start of year) and Dividends</small></div>
    <div><b>Balance Sheet</b>Assets = Liabilities + Equity<small>Assets, liabilities, Common Stock, and ending RE</small></div>
    <div><b>Equity</b>Common Stock + Ending Retained Earnings</div>
    <div><b>Dividends</b>Paid to owners. Not an expense, so not on the Income Statement.</div>
    <div><b>A loss</b>Type it with a minus sign, like -6000.</div></div></details>`;
}
// a finished statement set, for the investor packet and the teacher's answer view
function statementsHTML(cid, r, o = {}) {
  const b = B.books(cid, r), c = co(cid), a = b.a;
  const line = (k, cls = "") => `<div class="sl ${cls}"><span>${esc(B.A[k].n)}</span><b>${acct(a[k])}</b></div>`;
  const tot = (n, v, cls = "") => `<div class="sl tot ${cls}"><span>${esc(n)}</span><b>${acct(v)}</b></div>`;
  const of = t => b.accts.filter(k => B.A[k].t === t);
  const yr = B.ROUNDS[r].year;
  return `<div class="fs ${o.compact ? "compact" : ""}">
    <div class="paper"><div class="ph"><b>${esc(c.name)}</b><span>Income Statement</span><small>For ${yr} ended December 31</small></div>
      ${of("rev").map(k => line(k)).join("")}${tot("Total Revenue", b.rev, "sub")}
      ${of("exp").map(k => line(k)).join("")}${tot("Total Expenses", b.exp, "sub")}
      ${tot(b.ni < 0 ? "Net Loss" : "Net Income", b.ni, "dbl " + (b.ni < 0 ? "neg" : ""))}</div>
    <div class="paper"><div class="ph"><b>${esc(c.name)}</b><span>Statement of Retained Earnings</span><small>For ${yr} ended December 31</small></div>
      ${tot("Retained Earnings, start of year", b.bre)}${tot(b.ni < 0 ? "Less: Net Loss" : "Add: Net Income", b.ni)}${tot("Less: Dividends", -b.div)}
      ${tot("Retained Earnings, end of year", b.endRE, "dbl " + (b.endRE < b.bre ? "neg" : ""))}</div>
    <div class="paper"><div class="ph"><b>${esc(c.name)}</b><span>Balance Sheet</span><small>December 31, ${yr}</small></div>
      <div class="sh">Assets</div>${of("asset").map(k => line(k)).join("")}${tot("Total Assets", b.assets, "dbl")}
      <div class="sh">Liabilities</div>${of("liab").map(k => line(k)).join("")}${tot("Total Liabilities", b.liab, "sub")}
      <div class="sh">Stockholders' Equity</div>${line("cs")}<div class="sl"><span>Retained Earnings</span><b>${acct(b.endRE)}</b></div>${tot("Total Equity", b.eq, "sub " + (b.eq < 0 ? "neg" : ""))}
      ${tot("Total Liabilities + Equity", b.le, "dbl")}</div></div>`;
}
function keyNums(cid, r) {
  const b = B.books(cid, r), p = r > 0 ? B.books(cid, r - 1) : null;
  const chg = (now, was) => p ? `<em class="${now >= was ? "up" : "dn"}">${now >= was ? "▲" : "▼"} from ${money(was)}</em>` : "";
  return `<div class="keys">
    <div><span>Revenue</span><b>${money(b.rev)}</b>${chg(b.rev, p && p.rev)}</div>
    <div><span>Net income</span><b class="${b.ni < 0 ? "neg" : ""}">${money(b.ni)}</b>${chg(b.ni, p && p.ni)}</div>
    <div><span>Profit margin</span><b class="${b.ni < 0 ? "neg" : ""}">${(b.margin * 100).toFixed(1)}%</b><em>net income ÷ revenue</em></div>
    <div><span>Dividends</span><b>${money(b.div)}</b><em class="${b.div > b.ni ? "dn" : ""}">${b.div > Math.max(0, b.ni) ? "more than it earned" : b.div ? "less than it earned" : "none paid"}</em></div>
    <div><span>Debt</span><b class="${b.debtRatio > .6 ? "neg" : ""}">${Math.round(b.debtRatio * 100)}%</b><em>liabilities ÷ assets</em></div>
    <div><span>Cash</span><b>${money(b.cash)}</b></div></div>`;
}

function home() { K.stopTick(); document.body.classList.remove("wide", "finale-on"); app.style.zoom = ""; $("#who").hidden = true; ROLE === "teacher" ? hostSetup() : stuStart(); }

/* ============================================================ HOST */
let H = null;
async function hostSetup() {
  const N = await K.net("blineMock").catch(() => null); if (!N) return K.needSetup(hdr());
  const cfg = { size: 3, bsecs: 720, isecs: 360 };
  app.innerHTML = `${hdr()}<div class="panel wide-panel"><h2>Host a game</h2>
    <p>Group size (the game mixes the groups after Round 1 and again after Round 2):</p>
    <div class="seg" data-k="size"><button data-v="3" aria-pressed="true">Groups of 3</button><button data-v="2">Pairs</button></div>
    <p>Time to build the three statements:</p>
    <div class="seg" data-k="bsecs"><button data-v="480">8 min</button><button data-v="600">10 min</button><button data-v="720" aria-pressed="true">12 min</button><button data-v="900">15 min</button></div>
    <p>Time to read the books and invest:</p>
    <div class="seg" data-k="isecs"><button data-v="240">4 min</button><button data-v="360" aria-pressed="true">6 min</button><button data-v="480">8 min</button></div>
    <p class="note">About ${Math.round((720 + 360) / 60 * 3 + 20)} minutes with the defaults, plus the 8-slide intro. Everyone starts with ${money(B.START)}. Cash bonuses: ${money(B.BONUS[0])} for each step right on the first check (${money(B.BONUS[1])} second, ${money(B.BONUS[2])} third) and ${money(B.QBONUS)} per analyst question. Games last 14 days, so you can resume another day.</p>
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
      if (!g || g.game !== GAME) { $("#er").textContent = "No Bottom Line game with that code."; return; }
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
  if (fromPlayers && !["lobby", "intro", "seat", "build", "invest", "lesson"].includes(st.phase)) return;
  ({ lobby: hostLobby, intro: hostIntro, seat: hostSeat, build: hostBuild, invest: hostInvest, market: hostMarket, lesson: hostLesson, results: hostResults, end: hostEnd })[st.phase](fromPlayers);
}
function hostLobby() {
  app.innerHTML = K.lobbyHTML(H, "Bottom Line", PATH, `3 investing rounds · groups of ${H.meta.size === 3 ? "3" : "2"} · groups mix after Round 1 and Round 2 · everyone starts with ${money(B.START)}`);
  const row = app.querySelector("#start").parentNode;
  row.insertAdjacentHTML("afterbegin", `<button class="btn main" id="intro">Teach the intro first</button>`);
  $("#intro").onclick = () => hostSet({ ...H.state, phase: "intro", slide: 0 });
  $("#start").onclick = () => makeGroups(H.state);
  $("#end").onclick = hostErase;
  K.fit();
}
function makeGroups(st) {
  const ids = K.activeIds(H); if (ids.length < 2) return hostSet({ ...st, phase: "lobby" });
  const val = { ...(st.val || {}) }; ids.forEach(p => { if (val[p] == null) val[p] = B.START; });
  hostSet({ phase: "seat", r: 0, groups: K.groupUp(ids, {}, H.meta.size), hist: {}, val, tot: { ...val }, built: {}, log: [], names: K.namesMap(H) });
}
function slideHTML(s, i, n) {
  let body = "";
  if (s.f) body += `<div class="formula">${esc(s.f)}</div>`;
  if (s.grid) body += `<div class="sgrid5">${s.grid.map(g => `<div><b>${esc(g[0])}</b><span>${esc(g[1])}</span>${g[2] ? `<small>${esc(g[2])}</small>` : ""}</div>`).join("")}</div>`;
  if (s.flow) body += `<div class="flow">${s.flow.map((x, k) => k % 2 ? `<span class="arrow">→ ${esc(x)} →</span>` : `<span class="box">${esc(x)}</span>`).join("")}</div>`;
  if (s.b) body += `<ul class="sbul">${s.b.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return `<div class="slide"><div class="kick">${esc(s.k)} · ${i + 1} of ${n}</div><h2>${esc(s.h)}</h2>${body}</div>`;
}
function hostIntro(fromPlayers) {
  const st = H.state, i = st.slide || 0, n = B.SLIDES.length, ps = K.activeIds(H).length;
  if (fromPlayers && !$("#mk")) { const c = $("#pc"); if (c) c.textContent = plural(ps, "player") + " joined · code " + H.code; return; }
  app.innerHTML = slideHTML(B.SLIDES[i], i, n) + `<div class="row slidebar"><span class="note" id="pc">${plural(ps, "player")} joined · code ${H.code}</span><span style="flex:1"></span>
    <button class="btn" id="pv" ${i ? "" : "disabled"}>← Back</button>${i < n - 1 ? `<button class="btn main" id="nx">Next →</button>` : `<button class="btn main" id="mk" ${ps >= 2 ? "" : "disabled"}>Make the groups →</button>`}</div>`;
  $("#pv").onclick = () => hostSet({ ...st, slide: i - 1 });
  if ($("#nx")) $("#nx").onclick = () => hostSet({ ...st, slide: i + 1 });
  if ($("#mk")) $("#mk").onclick = () => makeGroups(st);
  K.fit();
}
// give each group a company: spread them evenly, and avoid companies its members already built
function assignCos(groups, built) {
  const ids = B.COMPANIES.map(c => c.id), cnt = {}; ids.forEach(c => cnt[c] = 0);
  const out = new Array(groups.length);
  K.shuffle(groups.map((g, i) => i)).forEach(i => {
    const g = groups[i];
    const pick = K.shuffle(ids).map(c => ({ c, s: g.filter(p => (built[p] || []).includes(c)).length * 100 + cnt[c] })).sort((x, y) => x.s - y.s)[0].c;
    out[i] = pick; cnt[pick]++;
  });
  return out;
}
function hostSeat(fromPlayers) {
  const st = H.state, patched = K.patchGroups(st.groups, K.activeIds(H), H.meta.size);
  if (JSON.stringify(patched) !== JSON.stringify(st.groups)) {
    const val = { ...(st.val || {}) }; patched.flat().forEach(p => { if (val[p] == null) val[p] = B.START; });
    return hostSet({ ...st, groups: patched, val, tot: { ...val }, names: K.namesMap(H) });
  }
  if (fromPlayers && H.rq === "seat") return;
  H.rq = "seat";
  const sub = st.r === 0 ? "Sit with your group. One device can do the work, and every device in the group shows the same screen."
    : st.r === 1 ? "Mix #1! Find your new group. Your portfolio comes with you." : "Mix #2! Last new group. Your portfolio comes with you.";
  app.innerHTML = K.seatHTML(H, { sub, go: `Everyone's seated: start ${RN(st.r)} →` });
  const h2 = app.querySelector(".hostbar h2"); if (h2) h2.textContent = st.r === 0 ? "Find your group" : "New groups";
  const k = app.querySelector(".hostbar .kick"); if (k) k.textContent = `Round ${st.r + 1} of 3 · ${RN(st.r)}`;
  app.querySelectorAll(".pcard .tn em").forEach(em => { const n = +em.textContent.replace(/[^0-9]/g, ""); em.textContent = "$" + num(n); });
  $("#go").onclick = () => {
    const cos = assignCos(st.groups, st.built || {}), built = { ...(st.built || {}) };
    st.groups.forEach((g, i) => g.forEach(p => built[p] = [...(built[p] || []), cos[i]]));
    hostSet({ ...st, phase: "build", co: cos, built, endsAt: Date.now() + H.meta.bsecs * 1000, prog: {}, hist: K.addHist(st.hist, st.groups), names: K.namesMap(H) });
  };
  K.bindRemove(H, () => { H.rq = null; hostSeat(); });
  K.fit();
}
// a group's record for this round: whichever member's is newest
function groupRec(g, field, r, players) {
  let best = null;
  g.forEach(p => { const c = players[p] && players[p][field] && players[p][field][r]; if (c && (!best || (c.at || 0) > (best.at || 0))) best = c; });
  return best;
}
const stepsOk = c => !c || !c.ok ? 0 : B.STEPS.filter(s => c.ok[s]).length;
function syncProg(recs) {
  const st = H.state, prog = {}; recs.forEach((c, i) => { if (c) prog[i] = c; });
  if (JSON.stringify(prog) !== JSON.stringify(st.prog || {})) {
    H.state = { ...st, prog };
    clearTimeout(H.pt); H.pt = setTimeout(() => H.N.set("games/" + H.code + "/state", H.state).catch(() => {}), 500);
  }
}
function plusTime(key, secs) {
  const st = H.state; hostSet({ ...st, [key]: Math.max(Date.now(), st[key]) + secs * 1000 });
}
function hostBuild() {
  const st = H.state, recs = st.groups.map(g => groupRec(g, "bk", st.r, H.players)), done = recs.filter(c => stepsOk(c) === 4).length;
  syncProg(recs);
  if (H.rq !== "build" + st.r + "|" + st.endsAt) {
    H.rq = "build" + st.r + "|" + st.endsAt;
    app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · ${RN(st.r)} · Step 1</div><h2>Build the books</h2></div>
      <div class="clock"><div class="secs big">${K.clockText(H.meta.bsecs)}</div><div class="count" id="cnt"></div></div></div>
      ${K.timerHTML(H.meta.bsecs)}
      <div class="stepkey">${B.STEPS.map((s, i) => `<span><b>${i + 1}</b> ${esc(B.STEPNAME[s])}</span>`).join("")}</div>
      <div class="gprog" id="gp"></div>
      <p class="note">Right on the first check: ${money(B.BONUS[0])} per step for everyone in the group. Second check ${money(B.BONUS[1])}, third ${money(B.BONUS[2])}.</p>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="ans">Answer key</button><button class="btn" id="plus">+2 minutes</button><button class="btn" id="close">Close building now</button></div>`;
    $("#close").onclick = () => hostCloseBuild();
    $("#plus").onclick = () => plusTime("endsAt", 120);
    $("#ans").onclick = () => answerKey();
    K.startTimer(app, H.meta.bsecs, st.endsAt, () => setTimeout(hostCloseBuild, 3000));
    K.fit();
  }
  $("#cnt").textContent = `${done} of ${st.groups.length} groups done`;
  $("#gp").innerHTML = st.groups.map((g, i) => { const n = stepsOk(recs[i]), c = co(st.co[i]);
    return `<div class="gp ${n === 4 ? "done" : ""}"><span class="pn">${i + 1}</span><div class="gpt"><b>${c.icon} ${esc(c.name)}</b><div class="pips">${[1, 2, 3, 4].map(k => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</div></div></div>`; }).join("");
  if (st.groups.length && done >= st.groups.length && !H.closing) { H.closing = setTimeout(() => { H.closing = null; if (H.state.phase === "build") hostCloseBuild(); }, 2500); }
}
function answerKey() {
  const st = H.state, ids = B.COMPANIES.map(c => c.id);
  const box = document.createElement("div"); box.className = "overlay";
  let cur = ids[0];
  const draw = () => { box.innerHTML = `<div class="ovin"><div class="row"><div class="kick">Answer key · ${RN(st.r)}</div><span style="flex:1"></span><button class="btn" id="ovx">Close</button></div>
    <div class="tabs">${ids.map(id => `<button data-c="${id}" class="${id === cur ? "on" : ""}">${co(id).icon} ${esc(co(id).name)}</button>`).join("")}</div>${statementsHTML(cur, st.r)}</div>`;
    box.querySelector("#ovx").onclick = () => box.remove();
    box.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { cur = b.dataset.c; draw(); }); };
  draw(); document.body.appendChild(box);
}
async function hostCloseBuild() {
  if (H.state.phase !== "build" || H.closingNow) return; H.closingNow = true; K.stopTick(); clearTimeout(H.pt);
  try { H.players = (await H.N.get(`games/${H.code}/players`)) || H.players; } catch (e) {}
  const st = H.state, recs = st.groups.map(g => groupRec(g, "bk", st.r, H.players));
  const res = recs.map(c => { const o = { total: 0 }; B.STEPS.forEach(s => { const ok = !!(c && c.ok && c.ok[s]), ch = (c && c.ch && c.ch[s]) || 0, sh = !!(c && c.sh && c.sh[s]);
    const b = B.bonusFor(ok, ch, sh); o[s] = { ok, ch, sh, b }; o.total += b; }); return o; });
  const val = { ...st.val }; st.groups.forEach((g, i) => g.forEach(p => { val[p] = (val[p] || B.START) + res[i].total; }));
  const first = {}; B.STEPS.forEach(s => first[s] = res.filter(x => x[s].ok && x[s].ch === 1 && !x[s].sh).length);
  const log = [...(st.log || []).filter(x => x.r !== st.r), { r: st.r, n: st.groups.length, first, co: st.co }];
  H.closingNow = false;
  hostSet({ ...st, phase: "invest", bres: res, val, tot: { ...val }, log, prog: {}, iEnds: Date.now() + H.meta.isecs * 1000, names: K.namesMap(H) });
}
function hostInvest() {
  const st = H.state, recs = st.groups.map(g => groupRec(g, "iv", st.r, H.players)), done = recs.filter(c => c && c.lock).length;
  syncProg(recs);
  if (H.rq !== "inv" + st.r + "|" + st.iEnds) {
    H.rq = "inv" + st.r + "|" + st.iEnds;
    const res = st.bres || [];
    app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · ${RN(st.r)} · Step 2</div><h2>Read the books and invest</h2></div>
      <div class="clock"><div class="secs big">${K.clockText(H.meta.isecs)}</div><div class="count" id="cnt"></div></div></div>
      ${K.timerHTML(H.meta.isecs)}
      <div class="revgrid"><div><div class="skh">Building bonuses</div>
        <div class="gscores">${st.groups.map((g, i) => `<div><span class="pn">${i + 1}</span><span class="gn">${co(st.co[i]).icon} ${esc(g.map(p => K.nameOf(H, p)).join(" & "))}</span><b>+${money((res[i] || {}).total || 0)}</b></div>`).join("")}</div>
        <div class="skh" style="margin-top:10px">Right on the first check</div>
        ${K.bars(B.STEPS.map(s => ({ label: B.STEPNAME[s], value: ((st.log.find(x => x.r === st.r) || {}).first || {})[s] || 0, max: st.groups.length, text: `${((st.log.find(x => x.r === st.r) || {}).first || {})[s] || 0} of ${st.groups.length}` })), { max: st.groups.length })}</div>
      <div><div class="skh">On every device now</div><ol class="debrief"><li>All four companies' finished statements</li><li>Two analyst questions (${money(B.QBONUS)} each)</li><li>Split the group's money in 10% blocks. Anything not invested stays in cash.</li></ol>
        <div class="gprog" id="gp"></div></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="plus">+2 minutes</button><button class="btn" id="close">Close investing now</button></div>`;
    $("#close").onclick = () => hostCloseInvest();
    $("#plus").onclick = () => plusTime("iEnds", 120);
    K.startTimer(app, H.meta.isecs, st.iEnds, () => setTimeout(hostCloseInvest, 3000));
    K.fit();
  }
  $("#cnt").textContent = `${done} of ${st.groups.length} groups locked in`;
  $("#gp").innerHTML = st.groups.map((g, i) => `<div class="gp ${recs[i] && recs[i].lock ? "done" : ""}"><span class="pn">${i + 1}</span><div class="gpt"><b>${recs[i] && recs[i].lock ? "Locked in" : recs[i] ? "Deciding…" : "Reading…"}</b></div></div>`).join("");
  if (st.groups.length && done >= st.groups.length && !H.iclosing) { H.iclosing = setTimeout(() => { H.iclosing = null; if (H.state.phase === "invest") hostCloseInvest(); }, 2500); }
}
const allocOf = c => { const a = {}; let s = 0; B.COMPANIES.forEach(x => { const v = Math.max(0, Math.min(10, Math.round(((c && c.al) || {})[x.id] || 0))); a[x.id] = v; s += v; });
  if (s > 10) B.COMPANIES.forEach(x => a[x.id] = 0); return a; }; // in 10% blocks; anything broken goes to cash
async function hostCloseInvest() {
  if (H.state.phase !== "invest" || H.closingNow) return; H.closingNow = true; K.stopTick(); clearTimeout(H.pt);
  try { H.players = (await H.N.get(`games/${H.code}/players`)) || H.players; } catch (e) {}
  const st = H.state, r = st.r, recs = st.groups.map(g => groupRec(g, "iv", r, H.players));
  const qs = B.QUESTIONS[r], rets = {}; B.COMPANIES.forEach(c => rets[c.id] = c.years[r].ret);
  const inv = recs.map(c => { const al = allocOf(c), q = qs.map((x, k) => c && c.q && c.q[k] != null ? c.q[k] : null);
    const qb = q.reduce((s, v, k) => s + (v === qs[k].a() ? B.QBONUS : 0), 0);
    const mult = (10 - Object.values(al).reduce((s, v) => s + v, 0)) / 10 + B.COMPANIES.reduce((s, x) => s + al[x.id] / 10 * (1 + rets[x.id]), 0);
    return { al, q, qb, mult }; });
  const before = { ...st.val }, val = { ...st.val };
  st.groups.forEach((g, i) => g.forEach(p => { val[p] = Math.round(((val[p] || B.START) + inv[i].qb) * inv[i].mult); }));
  const cls = {}; B.COMPANIES.forEach(c => cls[c.id] = inv.reduce((s, x) => s + x.al[c.id], 0) / Math.max(1, inv.length) * 10);
  const cash = 100 - Object.values(cls).reduce((s, v) => s + v, 0);
  const log = (st.log || []).map(x => x.r === r ? { ...x, qRight: qs.map((q, k) => inv.filter(v => v.q[k] === q.a()).length), cls, cash } : x);
  H.closingNow = false;
  hostSet({ ...st, phase: "market", inv, before, val, tot: { ...val }, cls, cash, log, prog: {}, names: K.namesMap(H) });
}
function hostMarket() {
  const st = H.state, r = st.r, qs = B.QUESTIONS[r];
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${r + 1} of 3 · ${RN(r)} · Step 3</div><h2>Market day</h2></div><p>Each stock moved on what its books showed.</p></div>
    <div class="mkt">${B.COMPANIES.map((c, i) => { const y = c.years[r];
      return `<div class="mcard ${y.ret >= 0 ? "up" : "dn"}" style="--d:${i * 1.2}s"><div class="mh"><span>${c.icon}</span><b>${esc(c.name)}</b></div>
        <div class="mret">${pct(y.ret)}</div><p>${esc(y.why)}</p><div class="mcls">Class put <b>${Math.round(st.cls[c.id])}%</b> here</div></div>`; }).join("")}</div>
    <div class="revgrid" style="margin-top:12px"><div><div class="skh">Analyst questions</div>${qs.map((q, k) => `<div class="tipline"><b>${esc(q.q)}</b> ${co(q.a()).icon} ${esc(co(q.a()).name)} <small>${((st.log.find(x => x.r === r) || {}).qRight || [])[k] || 0} of ${st.groups.length} groups right</small></div>`).join("")}</div>
      <div><div class="skh">The class kept ${Math.round(st.cash)}% in cash</div><p class="note">Cash is safe, but it doesn't grow.</p></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">Teachable moment →</button></div>`;
  $("#nx").onclick = () => hostSet({ ...st, phase: "lesson" });
  K.fit();
}
// how the class did this round, for the teachable moment
function roundStats(st) {
  const r = st.r, rets = B.COMPANIES.map(c => ({ c, ret: c.years[r].ret })).sort((a, b) => b.ret - a.ret);
  const best = rets[0], worst = rets[rets.length - 1];
  const inv = st.inv || [], avg = inv.length ? inv.reduce((t, x) => t + (x.mult - 1), 0) / inv.length : 0;
  const first = ((st.log || []).find(x => x.r === r) || {}).first || {};
  const weak = B.STEPS.map(k => ({ k, n: first[k] || 0 })).sort((a, b) => a.n - b.n)[0];
  return { best, worst, avg, weak, n: st.groups.length };
}
function hostLesson(fromPlayers) {
  const st = H.state, r = st.r, L = B.LESSONS[r], ids = st.groups.flat();
  const done = ids.filter(p => H.players[p] && H.players[p].rf && H.players[p].rf[r] && H.players[p].rf[r].t).length;
  if (fromPlayers) { const c = $("#rfc"); if (c) c.textContent = `${done} of ${ids.length} students have reflected`; return; }
  const S = roundStats(st);
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${r + 1} of 3 · ${RN(r)} · Teachable moment</div><h2>${esc(L.big)}</h2></div></div>
    <div class="revgrid lesson"><div>
      <p class="lead">${esc(L.sub)}</p>
      <div class="skh">Where it was hiding in the statements</div>
      <div class="clues">${B.COMPANIES.slice().sort((a, b) => b.years[r].ret - a.years[r].ret).map(c => `<div class="clue ${c.years[r].ret >= 0 ? "up" : "dn"}"><span class="ci">${c.icon}</span><b>${esc(c.name)}</b><em>${pct(c.years[r].ret)}</em><p>${esc(L.clue[c.id])}</p></div>`).join("")}</div>
      <div class="remember"><b>Remember</b>${esc(L.remember)}</div>
    </div><div>
      <div class="skh">How the class did</div>
      <div class="cstats">
        <div><span>Class average return</span><b class="${S.avg >= 0 ? "pos" : "neg"}">${pct(S.avg, 1)}</b></div>
        <div><span>Best possible (all in ${esc(S.best.c.name)})</span><b class="pos">${pct(S.best.ret)}</b></div>
        <div><span>Class money in ${esc(S.best.c.name)}</span><b>${Math.round(st.cls[S.best.c.id])}%</b></div>
        <div><span>Class money in ${esc(S.worst.c.name)}</span><b class="${st.cls[S.worst.c.id] >= 20 ? "neg" : ""}">${Math.round(st.cls[S.worst.c.id])}%</b></div>
        <div class="wide"><span>Toughest build step this round</span><b>${esc(B.STEPNAME[S.weak.k])}</b><small>${S.weak.n} of ${S.n} groups right on the first check</small></div>
      </div>
      <div class="skh" style="margin-top:12px">Reflect (on every device)</div>
      <div class="prompt">${esc(L.prompt)}</div>
      <p class="note">Students see this checklist and two examples: ${esc(B.STRONG.join(" · "))}.</p>
      <p class="note" id="rfc">${done} of ${ids.length} students have reflected</p>
      <div id="rfshow"></div>
      <div class="row"><button class="btn" id="show">Show 3 reflections (no names)</button></div>
    </div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">Portfolios →</button></div>`;
  $("#show").onclick = () => {
    const rs = K.shuffle(ids.map(p => H.players[p] && H.players[p].rf && H.players[p].rf[r] && H.players[p].rf[r].t).filter(Boolean)).slice(0, 3);
    $("#rfshow").innerHTML = rs.length ? rs.map(t => `<div class="rfq">“${esc(t)}”</div>`).join("") : `<p class="note">No reflections yet.</p>`;
  };
  $("#nx").onclick = () => hostSet({ ...st, phase: "results" });
  K.fit();
}
function hostResults() {
  const st = H.state, last = st.r >= 2, list = K.standings(st).slice(0, 10);
  const gi = st.groups.map((g, i) => ({ i, m: st.inv[i].mult })).sort((a, b) => b.m - a.m)[0];
  app.innerHTML = `<div class="hostbar"><div><div class="kick">Round ${st.r + 1} of 3 · ${RN(st.r)}</div><h2>Portfolios</h2></div>
    <p>${last ? "That was the last round. The money is final." : st.r === 0 ? "Next: Mix #1. New groups for the Series A round." : "Next: Mix #2. New groups for the Series B round."}</p></div>
    <div class="revgrid"><div><div class="skh">Leaderboard</div><div class="lbx">${list.map((x, i) => { const ch = x.s - (st.before[x.p] ?? x.s);
      return `<div><span class="r">${i + 1}</span><span class="n">${esc(K.nameOf(H, x.p))}</span><em class="${ch < 0 ? "neg" : ""}">${ch >= 0 ? "+" : "−"}${money(Math.abs(ch))}</em><b>${money(x.s)}</b></div>`; }).join("")}</div></div>
      <div>${gi ? `<div class="skh">Best investing group this round</div><div class="perfect small"><div class="ph"><span class="star">★</span>${esc(st.groups[gi.i].map(p => K.nameOf(H, p)).join(" & "))}<em>${pct(gi.m - 1, 1)}</em></div>
        <p>${B.COMPANIES.filter(c => st.inv[gi.i].al[c.id]).map(c => `${c.icon} ${esc(c.name)} ${st.inv[gi.i].al[c.id] * 10}%`).join(" · ") || "All cash"}</p></div>` : ""}
        <div class="skh" style="margin-top:10px">Talk about it</div><ol class="debrief">${["Which line on the statements told you the most?", "Did anyone fall for the company with the biggest revenue? Why is revenue not the same as profit?", "What would make you sell a company you own?"].slice(0, last ? 3 : 2).map(x => `<li>${esc(x)}</li>`).join("")}</ol></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="nx">${last ? "Final results →" : `Mix the groups: ${RN(st.r + 1)} →`}</button></div>`;
  $("#nx").onclick = () => {
    if (last) return hostSet({ ...st, phase: "end" });
    const ids = K.activeIds(H), val = { ...st.val }; ids.forEach(p => { if (val[p] == null) val[p] = B.START; });
    hostSet({ phase: "seat", r: st.r + 1, groups: K.groupUp(ids, st.hist || {}, H.meta.size), hist: st.hist, val, tot: { ...val }, built: st.built, log: st.log, names: K.namesMap(H) });
  };
  K.fit();
}
function hostEnd() {
  if (H.rq === "end") return; H.rq = "end";
  K.finale(H, "Bottom Line · Final", "Top 5 Investors", classResults, hostErase, () => { cleanupHost(); home(); });
  app.querySelectorAll(".finale .pts, .finale .row45 .s").forEach(el => el.textContent = "$" + el.textContent);
}
function classResults() {
  document.body.classList.remove("finale-on");
  const st = H.state, list = K.standings(st), log = (st.log || []).slice().sort((a, b) => a.r - b.r);
  const stepRate = s => { let a = 0, n = 0; log.forEach(x => { a += (x.first || {})[s] || 0; n += x.n; }); return { a, n }; };
  const rows = B.STEPS.map(s => { const { a, n } = stepRate(s), p = n ? a / n : 0;
    return `<div class="skr"><span>${esc(B.STEPNAME[s])}</span><div class="bar"><i class="${p >= .7 ? "" : p >= .4 ? "mid" : "lo"}" style="width:${Math.max(4, p * 100)}%"></i></div><em>${a} of ${n} groups</em></div>`; }).join("");
  const worst = B.STEPS.map(s => ({ s, ...stepRate(s) })).filter(x => x.n).sort((x, y) => x.a / x.n - y.a / y.n)[0];
  app.innerHTML = `<div class="rep"><h2>Class results</h2><div class="endgrid">
    <div class="skills"><div class="skh">Building the books: right on the first check</div>${rows}
      ${worst ? `<p class="note">Reteach first: <b>${esc(B.STEPNAME[worst.s])}</b>.</p>` : ""}
      <div class="skh" style="margin-top:10px">Analyst questions</div>${log.map(x => B.QUESTIONS[x.r].map((q, k) => `<div class="tipline"><b>${esc(RN(x.r))}:</b> ${esc(q.q)} <small>${(x.qRight || [])[k] || 0} of ${x.n} right</small></div>`).join("")).join("")}
      <div class="skh" style="margin-top:10px">Debrief</div>
      <ol class="debrief"><li>Turbo Tacos had the biggest revenue all three years. Why was it the worst investment?</li><li>PawPal lost money for two years and still won. What did the books show that the losses didn't?</li><li>Sole Revival's revenue went up in Year 3, but its stock fell. What happened on its statements?</li><li>Why do dividends go on the Retained Earnings Statement and not the Income Statement?</li></ol></div>
    <div class="skills"><div class="skh">Final portfolios</div><ol class="stand">${list.map(x => `<li><span>${esc(K.nameOf(H, x.p))}</span><em>${money(x.s)}</em></li>`).join("")}</ol></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn main" id="pod">Back to Top 5</button><button class="btn" id="rfv">Reflections</button><button class="btn" id="csv">Download CSV (with reflections)</button><button class="btn" id="erase">Erase game</button></div></div>`;
  $("#pod").onclick = () => { H.rq = null; hostEnd(); }; $("#erase").onclick = hostErase;
  $("#rfv").onclick = () => reflectionsView(list);
  $("#csv").onclick = () => { const rf = (p, r) => ((H.players[p] || {}).rf || {})[r] ? H.players[p].rf[r].t : "";
    const rowsC = [["Rank", "Name", "Final portfolio", "Gain", "Reflection: Seed Round", "Reflection: Series A", "Reflection: Series B"], ...list.map((x, i) => [i + 1, K.nameOf(H, x.p), x.s, x.s - B.START, rf(x.p, 0), rf(x.p, 1), rf(x.p, 2)])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rowsC.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `bottom-line-${H.code}.csv`; a.click(); };
  K.fit();
}
// every student's three reflections, alphabetical, for grading
function reflectionsView(list) {
  const rf = (p, r) => (((H.players[p] || {}).rf || {})[r] || {}).t || "";
  const ppl = list.map(x => x.p).sort((a, b) => K.nameOf(H, a).localeCompare(K.nameOf(H, b)));
  const box = document.createElement("div"); box.className = "overlay";
  box.innerHTML = `<div class="ovin"><div class="row"><div class="kick">Bottom Line · Reflections for grading</div><span style="flex:1"></span><button class="btn" id="pr">Print</button><button class="btn" id="ovx">Close</button></div>
    <table class="rftab"><thead><tr><th>Name</th>${B.ROUNDS.map(r => `<th>${esc(r.name)}</th>`).join("")}<th>Done</th></tr></thead><tbody>
    ${ppl.map(p => { const n = [0, 1, 2].filter(r => rf(p, r)).length; return `<tr><td><b>${esc(K.nameOf(H, p))}</b></td>${[0, 1, 2].map(r => `<td>${rf(p, r) ? esc(rf(p, r)) : "<em>missing</em>"}</td>`).join("")}<td class="n">${n}/3</td></tr>`; }).join("")}</tbody></table></div>`;
  document.body.appendChild(box);
  box.querySelector("#ovx").onclick = () => box.remove();
  box.querySelector("#pr").onclick = () => { document.body.classList.add("printrf"); window.print(); setTimeout(() => document.body.classList.remove("printrf"), 500); };
}
function cleanupHost() { K.stopTick(); if (H && H.off) H.off(); }
async function hostErase() { if (!H) return home(); cleanupHost(); try { await H.N.remove("games/" + H.code); } catch (e) {} H = null; home(); }

/* ============================================================ STUDENT */
let ME = null;
const SESS = K.sess("blineSession");
async function stuStart() {
  const N = await K.net("blineMock").catch(() => null); if (!N) return K.needSetup(hdr());
  K.joinForm({ N, game: GAME, title: "Bottom Line", sessKey: "blineSession", hdr: hdr(), onJoined: ctx => {
    if (ME && ME.off) ME.off();
    ME = { N, ...ctx, bk: { ...((ctx.rec && ctx.rec.bk) || {}) }, iv: { ...((ctx.rec && ctx.rec.iv) || {}) }, rf: { ...((ctx.rec && ctx.rec.rf) || {}) }, st: null, rq: null, draft: {}, tab: null, open: null };
    ME.off = N.on(`games/${ctx.code}/state`, s => { if (!ME) return; if (!s) return gameGone(); ME.st = s; stuRender(); });
  } });
}
function gameGone() { K.stopTick(); if (ME && ME.off) ME.off(); ME = null; SESS.clear();
  app.innerHTML = `<div class="wait"><h2>The game has ended</h2><p>Your teacher closed this game.</p><button class="btn main" id="h">OK</button></div>`; $("#h").onclick = home; }
const myVal = st => (st.val && st.val[ME.pid]) ?? B.START;
const mateNames = st => { const g = st.groups[K.groupOf(st, ME.pid)] || []; return g.filter(p => p !== ME.pid).map(p => (st.names || {})[p] || "a teammate"); };
const myCo = st => st.co && st.co[K.groupOf(st, ME.pid)];
function stuRender() {
  const M = ME, st = M.st; if (!st) return;
  const gi = st.groups ? K.groupOf(st, M.pid) : -1, inPlay = gi >= 0 || ["lobby", "intro", "end"].includes(st.phase);
  const key = st.phase + "|" + st.r + "|" + (st.phase === "seat" ? JSON.stringify(st.groups) : "") + (st.phase === "build" ? st.endsAt : "") + (st.phase === "invest" ? st.iEnds : "");
  if (key === M.rq) { if (st.phase === "build" || st.phase === "invest") syncGroup(); return; }
  const same = M.rq && M.rq.split("|").slice(0, 2).join("|") === st.phase + "|" + st.r; // only the clock changed (+2 minutes)
  M.rq = key;
  if (st.phase === "lobby" || st.phase === "intro") {
    K.stopTick();
    app.innerHTML = `<div class="wait"><h2>You're in, ${esc(M.name)}!</h2><p>${st.phase === "intro" ? "Watch the board for the quick intro to accounting." : "Watch the board. Your teacher will put everyone in groups."}</p><div class="big">${money(B.START)}</div><p>your starting portfolio</p></div>${cheatHTML()}`;
    return;
  }
  if (st.phase === "end") return stuEnd();
  if (!inPlay) { K.stopTick(); app.innerHTML = `<div class="wait"><h2>You're in, ${esc(M.name)}</h2><p>This round already started. You'll join a group next round.</p><div class="big">${money(myVal(st))}</div><p>your portfolio</p></div>`; return; }
  if (st.phase === "seat") {
    K.stopTick(); const mates = mateNames(st);
    app.innerHTML = `<div class="wait seat"><div class="kick">Round ${st.r + 1} of 3 · ${esc(RN(st.r))}</div><p>${st.r === 0 ? "Your group" : `Mix #${st.r}: your new group`}</p>
      <div class="tablebig mate">${mates.length ? esc(andList(mates)) : "Solo"}</div><p>Find them and sit together. One device is enough, but anyone can tap.</p><div class="tot">Your portfolio: ${money(myVal(st))}</div></div>`;
    return;
  }
  if (st.phase === "build") { M.rec = merged("bk"); return drawBuild(!same); }
  if (st.phase === "invest") { M.rec = merged("iv"); return drawInvest(!same); }
  if (st.phase === "market") return stuMarket();
  if (st.phase === "lesson") return stuLesson();
  if (st.phase === "results") return stuResults();
}
// my record, or my group's newer one from the teacher screen's sync
function merged(field) {
  const st = ME.st, gi = K.groupOf(st, ME.pid), mine = ME[field][st.r] || null, grp = st.prog && st.prog[gi];
  if (grp && (!mine || (grp.at || 0) > (mine.at || 0))) return JSON.parse(JSON.stringify(grp));
  return mine ? JSON.parse(JSON.stringify(mine)) : {};
}
function syncGroup() {
  const field = ME.st.phase === "build" ? "bk" : "iv", p = merged(field);
  if ((p.at || 0) > ((ME.rec && ME.rec.at) || 0)) {
    // drop my drafts on any step a groupmate just changed
    if (field === "bk") Object.keys(p.v || {}).forEach(s => { if (JSON.stringify((p.v || {})[s]) !== JSON.stringify(((ME.rec || {}).v || {})[s])) Object.keys(ME.draft).forEach(k => { if (k.startsWith(ME.st.r + "|" + s + "|")) delete ME.draft[k]; }); });
    ME.rec = p; field === "bk" ? drawBuild(false) : drawInvest(false);
  }
}
function save(field, rec) {
  const r = ME.st.r; rec.at = Date.now(); ME.rec = rec; ME[field][r] = rec;
  ME.N.update(`games/${ME.code}/players/${ME.pid}`, { [field + "/" + r]: rec }).catch(() => {});
}
// keep focus and cursor through a redraw
function redraw(html, fresh) {
  const a = document.activeElement, id = a && a.id, sel = a && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null, y = window.scrollY;
  app.innerHTML = html;
  if (!fresh) window.scrollTo(0, y);
  if (id) { const el = document.getElementById(id); if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
}

/* ---- Step 1: build the books ---- */
function drawBuild(fresh) {
  const M = ME, st = M.st, r = st.r, cid = myCo(st), c = co(cid), b = B.books(cid, r), rec = M.rec || {};
  rec.ok = rec.ok || {}; rec.ch = rec.ch || {}; rec.sh = rec.sh || {}; rec.v = rec.v || {}; rec.wr = rec.wr || {}; rec.sort = rec.sort || {};
  const mates = mateNames(st);
  const order = shuffleSeeded(b.accts, (M.code | 0) + r * 7 + cid.length);
  const stepHead = (s, i) => { const ch = rec.ch[s] || 0, ok = rec.ok[s], sh = rec.sh[s];
    const tag = ok ? (sh ? `<em class="shown">Answer shown · +$0</em>` : `<em class="okk">✓ +${money(B.bonusFor(true, ch, false))}</em>`) : ch ? `<em>${ch} of 3 checks used</em>` : `<em>${money(B.BONUS[0])} if right on the first check</em>`;
    return `<div class="step"><span>${i + 1}</span>${esc(B.STEPNAME[s])}${tag}</div>`; };
  let html = `<div class="kick">Round ${r + 1} of 3 · ${esc(RN(r))}${mates.length ? ` · with ${esc(andList(mates))}` : ""}</div>${K.timerHTML(M.meta.bsecs)}
    <div class="case"><div class="chead"><div><div class="kind">Your company · ${esc(B.ROUNDS[r].year)}</div><h2>${c.icon} ${esc(c.name)}</h2></div><div class="mine">Your portfolio<b>${money(myVal(st))}</b></div></div>
    <div class="cbody one"><div class="cline sit"><b>${esc(c.what)}</b>${esc(c.years[r].news)}</div></div></div>${cheatHTML()}`;

  // 1. sort
  html += stepHead("sort", 0);
  const wrongSort = new Set(rec.wr.sort || []);
  html += `<p class="note">Tap where each account goes. IS = Income Statement, RE = Retained Earnings Statement, BS = Balance Sheet.</p>
    <div class="sortlist">${order.map(k => { const v = rec.sort[k], bad = !rec.ok.sort && wrongSort.has(k);
      return `<div class="srow ${bad ? "bad" : ""} ${rec.ok.sort ? "done" : ""}"><span class="sn">${esc(B.A[k].n)}</span><span class="sa">${money(b.a[k])}</span>
        <div class="sbtn">${["is", "re", "bs"].map(h => `<button data-sort="${k}" data-h="${h}" class="${v === h ? "on" : ""}" ${rec.ok.sort ? "disabled" : ""}>${h.toUpperCase()}</button>`).join("")}</div></div>`; }).join("")}</div>
    ${checkBar("sort", rec)}`;
  // 2-4. statements, unlocked in order
  if (rec.ok.sort) html += stmtForm("is", 1, rec, b, c, stepHead);
  if (rec.ok.is) html += stmtForm("re", 2, rec, b, c, stepHead);
  if (rec.ok.re) html += stmtForm("bs", 3, rec, b, c, stepHead);
  if (rec.ok.bs) html += `<div class="fb"><b>The books are done</b>Building earned your group ${money(B.STEPS.reduce((s, x) => s + B.bonusFor(true, rec.ch[x] || 0, rec.sh[x]), 0))} each. Watch the board.</div>`;
  redraw(`<div class="qwrap play">${html}</div>`, fresh);
  K.startTimer(app, M.meta.bsecs, st.endsAt);

  app.querySelectorAll("[data-sort]").forEach(btn => btn.onclick = () => { const nr = clone(rec); nr.sort[btn.dataset.sort] = btn.dataset.h; save("bk", nr); drawBuild(false); });
  app.querySelectorAll("input[data-f]").forEach(inp => inp.oninput = () => { M.draft[inp.dataset.key] = inp.value; });
  app.querySelectorAll("[data-check]").forEach(btn => btn.onclick = () => doCheck(btn.dataset.check));
  app.querySelectorAll("[data-show]").forEach(btn => btn.onclick = () => doShow(btn.dataset.show));
}
const clone = o => JSON.parse(JSON.stringify(o));
function shuffleSeeded(a, seed) { a = a.slice(); let s = seed || 1; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function checkBar(s, rec) {
  if (rec.ok[s]) return "";
  const ch = rec.ch[s] || 0, wr = rec.wr[s];
  const msg = ch && wr ? (s === "sort" ? `${plural(wr.length, "account")} in the wrong place (in red). Fix and check again.` : `${plural(wr.length, "line")} not right yet (in red).`) : "";
  return `<div class="row checkbar">${ch < 3 ? `<button class="btn main" data-check="${s}">Check</button>` : `<button class="btn main" data-show="${s}">Show the answer</button>`}<span class="note ${ch ? "badtxt" : ""}">${msg}${ch >= 3 ? " Out of checks. Show the answer to keep going." : ""}</span></div>`;
}
function stmtForm(s, i, rec, b, c, stepHead) {
  const M = ME, r = M.st.r, wr = new Set(rec.ok[s] ? [] : (rec.wr[s] || [])), hints = rec.hint && rec.hint[s] || {}, done = rec.ok[s];
  const yr = B.ROUNDS[r].year, a = b.a;
  const of = t => b.accts.filter(k => B.A[k].t === t);
  const line = k => `<div class="sl"><span>${esc(B.A[k].n)}</span><b>${acct(a[k])}</b></div>`;
  const inp = (f, label, cls = "") => { const key = `${r}|${s}|${f}`, saved = (rec.v[s] || {})[f] ?? "", val = done ? saved : (M.draft[key] ?? saved);
    return `<div class="sl in ${cls} ${wr.has(f) ? "bad" : ""}"><span>${esc(label)}</span><input id="f-${s}-${f}" data-f="${f}" data-key="${key}" inputmode="text" autocomplete="off" value="${esc(val)}" ${done ? "disabled" : ""} placeholder="$"></div>${hints[f] && !done ? `<div class="hint">${esc(hints[f])}</div>` : ""}`; };
  const title = { is: "Income Statement", re: "Statement of Retained Earnings", bs: "Balance Sheet" }[s];
  let body = "";
  if (s === "is") body = `<div class="sh">Revenue</div>${of("rev").map(line).join("")}${inp("rev", "Total Revenue", "sub")}
    <div class="sh">Expenses</div>${of("exp").map(line).join("")}${inp("exp", "Total Expenses", "sub")}${inp("ni", "Net Income (or Net Loss)", "dbl")}`;
  if (s === "re") body = `<div class="refbox"><span>From your sort:</span>${of("bre").concat(of("div")).map(line).join("")}<span>From your Income Statement:</span><div class="sl"><span>Net Income</span><b>${acct(b.ni)}</b></div></div>
    ${inp("bre", "Retained Earnings, start of year")}${inp("ni", "Add: Net Income (a loss is negative)")}${inp("div", "Less: Dividends")}${inp("end", "Retained Earnings, end of year", "dbl")}`;
  if (s === "bs") body = `<div class="sh">Assets</div>${of("asset").map(line).join("")}${inp("ta", "Total Assets", "dbl")}
    <div class="sh">Liabilities</div>${of("liab").map(line).join("")}${inp("tl", "Total Liabilities", "sub")}
    <div class="sh">Stockholders' Equity</div>${line("cs")}${inp("re", "Retained Earnings (end of year)")}${inp("te", "Total Stockholders' Equity", "sub")}${inp("tle", "Total Liabilities + Equity", "dbl")}`;
  return stepHead(s, i) + `<div class="paper work"><div class="ph"><b>${esc(c.name)}</b><span>${title}</span><small>${s === "bs" ? `December 31, ${yr}` : `For ${yr} ended December 31`}</small></div>${body}</div>${checkBar(s, rec)}`;
}
function doCheck(s) {
  const M = ME, st = M.st, r = st.r, cid = myCo(st), rec = clone(M.rec || {});
  ["ok", "ch", "sh", "v", "wr", "sort", "hint"].forEach(k => rec[k] = rec[k] || {});
  rec.ch[s] = (rec.ch[s] || 0) + 1;
  if (s === "sort") { const res = B.checkSort(cid, r, rec.sort); rec.wr.sort = res.wrong; if (res.ok) rec.ok.sort = true; }
  else {
    const vals = {}; B.FIELDS[s].forEach(f => { const el = document.getElementById(`f-${s}-${f.k}`); vals[f.k] = el ? el.value.trim() : ""; });
    rec.v[s] = vals; const res = B.checkStatement(cid, r, s, vals); rec.wr[s] = res.wrong; rec.hint[s] = res.hints; if (res.ok) rec.ok[s] = true;
  }
  K.beep(rec.ok[s] ? 880 : 220, .08);
  save("bk", rec); drawBuild(false);
  if (rec.ok[s]) setTimeout(() => { const steps = app.querySelectorAll(".step"); const el = steps[B.STEPS.indexOf(s) + 1]; if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
}
function doShow(s) {
  const M = ME, st = M.st, r = st.r, cid = myCo(st), b = B.books(cid, r), rec = clone(M.rec || {});
  ["ok", "ch", "sh", "v", "wr", "sort", "hint"].forEach(k => rec[k] = rec[k] || {});
  rec.sh[s] = true; rec.ok[s] = true;
  if (s === "sort") b.accts.forEach(k => rec.sort[k] = B.HOME[B.A[k].t]);
  else { const v = {}; B.FIELDS[s].forEach(f => v[f.k] = String(b.answers[s][f.k])); rec.v[s] = v; }
  save("bk", rec); drawBuild(false);
}

/* ---- Step 2: read and invest ---- */
function drawInvest(fresh) {
  const M = ME, st = M.st, r = st.r, rec = M.rec || {}, mine = myCo(st), qs = B.QUESTIONS[r], gi = K.groupOf(st, M.pid);
  rec.al = rec.al || {}; rec.q = rec.q || {};
  const tab = M.tab && B.byId[M.tab] ? M.tab : mine;
  const al = B.COMPANIES.map(c => rec.al[c.id] || 0), used = al.reduce((s, v) => s + v, 0), bonus = ((st.bres || [])[gi] || {}).total || 0;
  const v = myVal(st);
  let html = `<div class="kick">Round ${r + 1} of 3 · ${esc(RN(r))} · Read and invest</div>${K.timerHTML(M.meta.isecs)}
    <div class="banner"><span>Your portfolio</span><b>${money(v)}</b><small>${bonus ? `includes +${money(bonus)} from building the books` : "no building bonus this round"}</small></div>
    <div class="step"><span>1</span>Read the books</div>
    <div class="tabs">${B.COMPANIES.map(c => `<button data-tab="${c.id}" class="${c.id === tab ? "on" : ""}">${c.icon} ${esc(c.name)}${c.id === mine ? " ★" : ""}</button>`).join("")}</div>
    <div class="packet"><div class="news"><b>${esc(co(tab).what)}</b> ${esc(co(tab).years[r].news)}</div>${keyNums(tab, r)}${statementsHTML(tab, r, { compact: true })}</div>
    <div class="step"><span>2</span>Analyst questions <em>${money(B.QBONUS)} each</em></div>
    ${qs.map((q, k) => { const pick = rec.q[k], right = pick != null && pick === q.a();
      return `<div class="aq"><p>${esc(q.q)}</p><div class="sopts four">${B.COMPANIES.map(c => `<button class="sopt ${pick === c.id ? "on" : ""} ${pick != null && c.id === q.a() ? "right" : ""}" data-q="${k}" data-c="${c.id}" ${pick != null ? "disabled" : ""}><b>${c.icon} ${esc(c.name)}</b></button>`).join("")}</div>
        ${pick != null ? `<div class="fb ${right ? "" : "no"}"><b>${right ? `Right! +${money(B.QBONUS)}` : "Not this time"}</b>${esc(q.why)}</div>` : ""}</div>`; }).join("")}
    <div class="step"><span>3</span>Invest your money <em>in 10% blocks</em></div>
    <p class="note">Your group picks one split, and it applies to each person's own portfolio. Anything you don't invest stays in cash: safe, but it doesn't grow.</p>
    <div class="alloc">${B.COMPANIES.map((c, i) => `<div class="arow"><span class="an">${c.icon} ${esc(c.name)}</span>
      <div class="stepper"><button data-a="${c.id}" data-d="-1" ${al[i] <= 0 || rec.lock ? "disabled" : ""}>−</button><span><b>${al[i] * 10}%</b><br>${money(Math.round(v * al[i] / 10))}</span><button class="pl" data-a="${c.id}" data-d="1" ${used >= 10 || rec.lock ? "disabled" : ""}>+</button></div></div>`).join("")}
      <div class="arow cashrow"><span class="an">💵 Cash</span><span><b>${(10 - used) * 10}%</b> · ${money(Math.round(v * (10 - used) / 10))}</span></div></div>
    <div class="buybar"><div class="meter"><div class="blocks">${Array.from({ length: 10 }, (_, k) => `<i class="${k < used ? "f" : ""}"></i>`).join("")}</div><span>${used * 10}% invested</span></div>
      ${rec.lock ? `<span class="okk">✓ Locked in</span><button class="btn" id="unlock">Change it</button>` : `<button class="btn main" id="lock">Lock in our split</button>`}</div>`;
  redraw(`<div class="qwrap play">${html}</div>`, fresh);
  K.startTimer(app, M.meta.isecs, st.iEnds);
  app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { M.tab = b.dataset.tab; drawInvest(false); });
  app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const nr = clone(rec); nr.q[b.dataset.q] = b.dataset.c; K.beep(b.dataset.c === qs[+b.dataset.q].a() ? 880 : 220, .08); save("iv", nr); drawInvest(false); });
  app.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const nr = clone(rec), cur = nr.al[b.dataset.a] || 0, d = +b.dataset.d;
    if (d > 0 && used >= 10) return; nr.al[b.dataset.a] = Math.max(0, Math.min(10, cur + d)); save("iv", nr); drawInvest(false); });
  if ($("#lock")) $("#lock").onclick = () => { const nr = clone(rec); nr.lock = true; K.beep(660, .06); save("iv", nr); drawInvest(false); };
  if ($("#unlock")) $("#unlock").onclick = () => { const nr = clone(rec); nr.lock = false; save("iv", nr); drawInvest(false); };
}

/* ---- Step 3: market day and portfolios ---- */
function stuMarket() {
  K.stopTick();
  const st = ME.st, r = st.r, gi = K.groupOf(st, ME.pid), inv = (st.inv || [])[gi] || { al: {}, qb: 0, mult: 1 };
  const before = (st.before || {})[ME.pid] ?? B.START, after = myVal(st), ch = after - before;
  app.innerHTML = `<div class="qwrap"><div class="kick">${esc(RN(r))} · Market day</div>
    <div class="banner ${ch >= 0 ? "up" : "dn"}"><span>Your portfolio</span><b>${money(after)}</b><small>${ch >= 0 ? "▲ up" : "▼ down"} ${money(Math.abs(ch))} this round${inv.qb ? ` (includes +${money(inv.qb)} from analyst questions)` : ""}</small></div>
    <div class="mkt small">${B.COMPANIES.map(c => { const y = c.years[r], a = inv.al[c.id] || 0;
      return `<div class="mcard ${y.ret >= 0 ? "up" : "dn"} in"><div class="mh"><span>${c.icon}</span><b>${esc(c.name)}</b></div><div class="mret">${pct(y.ret)}</div>
        <div class="mcls">You had <b>${a * 10}%</b> here</div><p>${esc(y.why)}</p></div>`; }).join("")}</div></div>`;
}
function stuLesson() {
  K.stopTick();
  const M = ME, st = M.st, r = st.r, L = B.LESSONS[r], gi = K.groupOf(st, M.pid), inv = (st.inv || [])[gi] || { al: {}, q: [], qb: 0, mult: 1 };
  const bres = (st.bres || [])[gi] || {}, S = roundStats(st), myRet = inv.mult - 1;
  const firstTry = B.STEPS.filter(k => bres[k] && bres[k].ok && bres[k].ch === 1 && !bres[k].sh);
  const missed = B.STEPS.filter(k => !firstTry.includes(k));
  const qRight = B.QUESTIONS[r].filter((q, k) => inv.q && inv.q[k] === q.a()).length;
  const held = B.COMPANIES.map(c => ({ c, a: inv.al[c.id] || 0 })).sort((a, b) => b.a - a.a);
  const top = held[0], cash = 10 - held.reduce((t, x) => t + x.a, 0);
  let read;
  if (!top || !top.a) read = `Your group kept everything in cash. Safe, but the best company returned ${pct(S.best.ret)} this round.`;
  else if (top.c.id === S.worst.c.id) read = `Most of your money was in ${top.c.name}, the round's worst stock (${pct(S.worst.c.years[r].ret)}). The clue was in its books: ${L.clue[top.c.id]}`;
  else if (top.c.id === S.best.c.id) read = `Great read. Most of your money was in ${top.c.name}, the round's best stock (${pct(S.best.ret)}). Its books showed it: ${L.clue[top.c.id]}`;
  else read = `Your biggest bet was ${top.c.name} (${pct(top.c.years[r].ret)}). What its books showed: ${L.clue[top.c.id]}`;
  const saved = M.rf[r] && M.rf[r].t, draft = M.rfDraft && M.rfDraft[r] != null ? M.rfDraft[r] : (saved || "");
  app.innerHTML = `<div class="qwrap"><div class="kick">${esc(RN(r))} · Teachable moment</div><h2 class="lbig">${esc(L.big)}</h2>
    <div class="step"><span>1</span>How your group did</div>
    <div class="mystats">
      <div><span>Your return</span><b class="${myRet >= 0 ? "pos" : "neg"}">${pct(myRet, 1)}</b><small>class ${pct(S.avg, 1)} · best ${pct(S.best.ret)}</small></div>
      <div><span>Built right on 1st check</span><b>${firstTry.length} of 4</b><small>${missed.length ? "Review: " + esc(missed.map(k => B.STEPNAME[k]).join(", ")) : "Perfect books!"}</small></div>
      <div><span>Analyst questions</span><b>${qRight} of 2</b><small>${cash ? `${cash * 10}% kept in cash` : "fully invested"}</small></div>
    </div>
    <div class="fb ${top && top.a && top.c.id === S.worst.c.id ? "no" : ""}"><b>Your read</b>${esc(read)}</div>
    <div class="remember"><b>Remember</b>${esc(L.remember)}</div>
    <div class="step"><span>2</span>Reflect</div>
    <p class="prompt">${esc(L.prompt)}</p>
    <div class="strong"><b>A strong reflection:</b><ul>${B.STRONG.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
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
  app.innerHTML = `<div class="wait"><div class="kick">${esc(RN(st.r))} · Portfolios</div><h2>${rank ? ord(rank) + " place" : "Nice work"}</h2>
    <div class="big">${money(myVal(st))}</div><p>${st.r < 2 ? "Watch the board. The groups are about to get mixed." : "That was the last round."}</p></div>`;
}
function stuEnd() {
  K.stopTick();
  const st = ME.st, list = K.standings(st), rank = list.findIndex(x => x.p === ME.pid) + 1, v = myVal(st);
  app.innerHTML = `<div class="wait"><div class="kick">Bottom Line · Final</div><h2>${rank ? ord(rank) + " of " + list.length : "Game over"}</h2>
    <div class="big">${money(v)}</div><p>${v >= B.START ? "You grew" : "You lost"} ${money(Math.abs(v - B.START))} (${pct(v / B.START - 1, 1)}) from your ${money(B.START)} start.</p></div>`;
}

home();
