"use strict";
{
const E = window.GS, { CARDS, SETS, IDS } = E;
const $ = (q, r) => (r || document).querySelector(q);
const $$ = (q, r) => [...(r || document).querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let pace = 1; // the game can run the opponents faster
const wait = (ms) => new Promise((r) => setTimeout(r, (calm ? Math.min(ms, 600) : ms) * pace));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("gostop." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("gostop." + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ---------- words ---------- */
const MONTHS = [
  ["January", "Pine", "솔", "sol"], ["February", "Plum blossom", "매화", "maehwa"], ["March", "Cherry blossom", "벚꽃", "beotkkot"],
  ["April", "Wisteria", "흑싸리", "heukssari"], ["May", "Iris", "난초", "nancho"], ["June", "Peony", "모란", "moran"],
  ["July", "Bush clover", "홍싸리", "hongssari"], ["August", "Hill and moon", "공산", "gongsan"], ["September", "Chrysanthemum", "국화", "gukhwa"],
  ["October", "Maple", "단풍", "danpung"], ["November", "Paulownia", "오동", "odong"], ["December", "Rain", "비", "bi"],
];
const TYPES = {
  gwang: ["Brights", "광", "gwang"], yeol: ["Animals", "열끗", "yeolkkeut"], tti: ["Ribbons", "띠", "tti"], pi: ["Junk", "피", "pi"],
};
const EVENTS = {
  jjok: ["쪽", "Jjok", "threw a card with no match, then flipped its partner. That takes both."],
  ppeok: ["뻑", "Ppeok", "matched a card, but the flip was the same month. All three stay stuck on the floor."],
  ttadak: ["따닥", "Ttadak", "played on a pair and flipped the fourth. That takes all four."],
  stack: ["싹", "Took the stack", "had the fourth card for a stack of three. That takes all four."],
  sweep: ["싹쓸이", "Ssakssuri", "cleared the floor."],
  bomb: ["폭탄", "Poktan, a bomb", "played three of a month at once. That takes all four, doubles the hand and earns two free flips."],
};
const mon = (id) => MONTHS[CARDS[id].m - 1];
const label = (id) => `${mon(id)[0]} ${CARDS[id].name}`;
const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ---------- card markup ---------- */
const img = (id) => `<img src="cards/${id}.svg" alt="">`;
const face = (id, cls) => `<span class="card ${cls || ""}" data-id="${id}" role="img" aria-label="${label(id)}">${img(id)}</span>`;
const tap = (id, act, cls, more) => `<button type="button" class="card ${cls || ""}" data-id="${id}" data-act="${act}" aria-label="${label(id)}" ${more || ""}>${img(id)}</button>`;
const back = () => `<span class="card">${img("back")}</span>`;
/* Overlapping cards, each in a slot that can shrink. */
const lap = (ids, fn) => ids.map((id) => `<i>${fn(id)}</i>`).join("");
const row = (ids, over) => `<div class="row" style="--lap:${over ?? -.3}">${ids.map((i) => face(i)).join("")}</div>`;

/* ---------- learn ---------- */
$("#fan").innerHTML = ["1-1", "3-1", "8-1", "11-1", "12-1"].map((id, i) => tap(id, "show", "", `style="--r:${(i - 2) * 9}deg"`)).join("");

const FILTERS = [
  ["all", "Whole deck", "", IDS, ""],
  ["gwang", "Brights", "광", IDS.filter((i) => CARDS[i].type === "gwang"), "The five brights carry a red 光 seal, read gwang. Three score 3 points, four score 4, all five score 15. A three that includes December’s rain man scores only 2."],
  ["godori", "Godori", "고도리", SETS.godori.ids, "Five birds on three cards: February’s warbler, April’s cuckoo and August’s three geese. Worth 5 points together, the best small set in the deck."],
  ["hong", "Hongdan", "홍단", SETS.hong.ids, "Red ribbons marked 홍단: January, February and March. 3 points."],
  ["cheong", "Cheongdan", "청단", SETS.cheong.ids, "Blue ribbons marked 청단: June, September and October. 3 points."],
  ["cho", "Chodan", "초단", SETS.cho.ids, "Plain red ribbons: April, May and July. 3 points. December’s ribbon is also plain red but does not belong."],
  ["yeol", "Animals", "열끗", IDS.filter((i) => CARDS[i].type === "yeol"), "Nine picture cards, though the bridge and the sake cup are not animals at all. Five score 1 point, and each extra adds 1."],
  ["tti", "Ribbons", "띠", IDS.filter((i) => CARDS[i].type === "tti"), "Ten ribbons of any colour. Five score 1 point, and each extra adds 1."],
  ["pi", "Junk", "피", IDS.filter((i) => CARDS[i].type === "pi"), "Plants with nothing on them. Ten score 1 point, and each extra adds 1. Two count double: the November paulownia with the red base, and December’s dark gate."],
];
let filter = "all", chosen = "1-1";
$("#chips").innerHTML = FILTERS.map((f) => `<button type="button" data-act="filter" data-f="${f[0]}">${f[1]}${f[2] ? ` <span lang="ko">${f[2]}</span>` : ""}</button>`).join("");
$("#year").innerHTML = MONTHS.map((m, i) => `<div class="month"><p><b>${m[0]}</b> ${m[1].replace("santh", "san&shy;th")}<br><span lang="ko">${m[2]}</span> ${m[3]}</p>${[1, 2, 3, 4].map((j) => tap(`${i + 1}-${j}`, "show")).join("")}</div>`).join("");
function describe(id) {
  const c = CARDS[id], t = TYPES[c.type];
  const kind = c.type === "pi" ? (c.pi === 2 ? "Double junk, <span lang=\"ko\">쌍피</span> ssangpi. Counts as two." : "Junk, <span lang=\"ko\">피</span> pi. Counts as one.")
    : `${{ gwang: "Bright", yeol: "Animal", tti: "Ribbon" }[c.type]}, <span lang="ko">${t[1]}</span> ${t[2]}.`;
  let use = "";
  if (c.set) use = ` Part of ${SETS[c.set].name} <span lang="ko">${SETS[c.set].ko}</span> with ${list(SETS[c.set].ids.filter((x) => x !== id).map((x) => mon(x)[0]))}: ${SETS[c.set].pts} points for all three.`;
  else if (c.rain) use = " The weakest bright: a set of three that includes it scores 2, not 3.";
  else if (c.type === "gwang") use = " Collect three brights for 3 points, or all five for 15.";
  else if (c.cup) use = " Can count as double junk instead, whichever scores more.";
  else if (id === "12-3") use = " Counts toward five ribbons, but belongs to no ribbon set.";
  return `<h3>${mon(id)[0]}: ${c.name}</h3><p>${kind}${use} Matches the other three ${mon(id)[1].toLowerCase()} cards.</p>`;
}
function drawDeck() {
  const f = FILTERS.find((x) => x[0] === filter);
  $$("#chips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));
  $$("#year .card").forEach((b) => {
    const id = b.dataset.id;
    b.classList.toggle("dim", !f[3].includes(id));
    b.classList.toggle("hot", id === chosen);
    b.setAttribute("aria-pressed", id === chosen);
  });
  $("#detail").innerHTML = chosen ? face(chosen) + `<div>${describe(chosen)}</div>` : `<div><h3>${f[1]} <span lang="ko">${f[2]}</span></h3><p>${f[4]}</p></div>`;
}
drawDeck();

$("#steps").innerHTML = [
  [face("5-3") + face("5-1", "gap"), "Play", "Put one hand card on a floor card of the same month."],
  [back() + face("9-3", "gap"), "Flip", "Turn over the top card of the deck. It matches the floor the same way."],
  [face("5-3") + face("5-1", "over"), "Take", "Any pairs you made go to your pile. Then it is the other player’s turn."],
].map((s, i) => `<li><div class="pic">${s[0]}</div><h3>${i + 1}. ${s[1]}</h3><p>${s[2]}</p></li>`).join("");

$("#scores").innerHTML = [
  ["Brights", "광", ["1-1", "3-1", "8-1"], "3", "points for three", "Four brights score 4 and all five score 15. If one of your three is the December rain man, it scores 2."],
  ["Godori", "고도리", SETS.godori.ids, "5", "points", "The three bird cards: warbler, cuckoo, geese."],
  ["Hongdan", "홍단", SETS.hong.ids, "3", "points", "Red ribbons marked with their name, 홍단."],
  ["Cheongdan", "청단", SETS.cheong.ids, "3", "points", "Blue ribbons marked 청단."],
  ["Chodan", "초단", SETS.cho.ids, "3", "points", "Plain red ribbons, but not December’s."],
  ["Any five animals", "열끗", ["5-1", "6-1", "7-1", "10-1", "12-2"], "1", "point", "Each extra animal adds 1. Godori birds count here as well."],
  ["Any five ribbons", "띠", ["1-2", "4-2", "6-2", "7-2", "12-3"], "1", "point", "Each extra ribbon adds 1, on top of any ribbon set."],
  ["Ten junk", "피", ["1-3", "2-3", "3-3", "4-3", "5-3", "6-3", "7-3", "8-3", "11-2"], "1", "point", "Each extra adds 1. Double junk counts as two, so these nine cards make ten."],
].map((s) => `<div><h3>${s[0]} <span lang="ko">${s[1]}</span></h3><span class="big">${s[3]}<small>${s[4]}</small></span>${row(s[2], s[2].length > 5 ? -.52 : -.2)}<p>${s[5]}</p></div>`).join("");

$("#ladder").innerHTML = [["Stop", 7, "Your 7 points"], ["1 go", 8, "7 + 1"], ["2 go", 9, "7 + 2"], ["3 go", 20, "(7 + 3) × 2"], ["4 go", 44, "(7 + 4) × 4"]]
  .map((l) => `<div><b>${l[0]}</b><i style="width:${l[1] / 44 * 100}%">${l[1]}</i><small>${l[2]}</small></div>`).join("");
/* What doubles the bill: each rule is a picture, and tapping one adds it to the bill. */
const fanOf = (ids, step) => `<span class="fan3" style="--step:${step}">${lap(ids, (id) => `<span class="card">${img(id)}</span>`)}</span>`;
const versus = (mine, a, theirs, b) => `<span class="vs"><span>${mine}<em>You: ${a}</em></span><span>${theirs}<em>Loser: ${b}</em></span></span>`;
const callout = (ko) => `<span class="big callout" lang="ko">${ko}</span>`;
const DOUBLES = [
  ["The loser got caught", [
    ["pi", "Pi-bak", "피박", versus(fanOf(["1-3", "2-3", "3-3", "4-3", "5-3", "6-3", "7-3", "8-3", "9-3", "10-3"], .24), "10 junk", fanOf(["1-4", "5-4", "9-4", "11-3"], .24), "only 4"), "You scored with junk, and they have 7 or fewer."],
    ["gwang", "Gwang-bak", "광박", versus(fanOf(["1-1", "3-1", "8-1"], .5), "3 brights", `<span class="fan3 ghosts" style="--step:.5"><i></i><i></i><i></i></span>`, "none"), "You scored with brights, and they have none at all."],
    ["go", "Go-bak", "고박", versus(callout("스톱"), "stopped, won", callout("고"), "had said go"), "They said go, then you won. With three players, they pay both losers’ shares instead."],
  ]],
  ["The hand was worth more", [
    ["shake", "Shake", "흔들기", `<span class="shaking">${fanOf(["7-1", "7-3", "7-4"], .8)}</span><em>Three July cards, shown to everyone</em>`, "You held three of a month and showed them before playing one."],
    ["bomb", "Bomb", "폭탄", `<span class="bombed"><span class="card">${img("11-1")}</span>${fanOf(["11-2", "11-3", "11-4"], .42)}</span><em>Three from your hand onto the fourth</em>`, "You slapped down three of a month at once and took all four."],
    ["yeol", "Seven animals", "멍박", `${fanOf(["2-1", "4-1", "5-1", "6-1", "7-1", "10-1", "12-2"], .42)}<em>Seven or more in your pile</em>`, "You collected at least seven animal cards."],
    ["draw", "Draw", "나가리", `<span class="vs"><span><span class="fan3 ghosts" style="--step:.5"><i></i></span><em>Last hand: no winner</em></span><span>${callout("× 2")}<em>This hand</em></span></span>`, "Nobody finished the last hand, so this one counts double."],
  ]],
];
const doubled = new Set(["pi"]);
$("#doubles").innerHTML = DOUBLES.map(([title, items]) => `<h4>${title}</h4><div class="dbls n${items.length}">${items.map(([k, name, ko, pic, text]) => `<button type="button" class="dbl" data-act="double" data-k="${k}"><span class="dpic">${pic}</span><span class="dname"><b>${name} <span lang="ko">${ko}</span></b><span class="big">× 2</span></span><span>${text}</span></button>`).join("")}</div>`).join("");
function drawBill() {
  $$(".dbl").forEach((b) => b.setAttribute("aria-pressed", doubled.has(b.dataset.k)));
  const on = DOUBLES.flatMap((d) => d[1]).filter((d) => doubled.has(d[0]));
  $("#billsum").innerHTML = `<span class="big">7</span><span class="terms"><span>points</span>${on.map((d) => `<span><b>× 2</b> ${d[1].toLowerCase()}</span>`).join("")}</span><span class="big">= ${7 * 2 ** on.length}</span>`;
}

drawBill();

/* ---------- the table, shared by practice hands and the game ---------- */
/* Every month has its own place on the floor, six either side of the deck, so
   cards never shuffle about and the empty places show what is missing. */
function floorHTML(s, o) {
  const opts = o.pick ? s.pend.options : [], mv = o.sel && E.moves(s).find((m) => m.id === o.sel);
  const onto = mv && !mv.bomb && !mv.shake ? CARDS[o.sel].m : 0; // the match itself can be tapped
  const has = (k, id) => o[k] && o[k].includes(id) ? k + " " : "";
  return `<div class="floor">${MONTHS.map((m, i) => {
    const g = E.onFloor(s, i + 1);
    if (!g.length) return onto === i + 1 ? `<button type="button" class="place drop" data-act="onto">Leave it here</button>` : `<div class="place" aria-hidden="true"><span>${m[0].slice(0, 3)}</span></div>`;
    return `<div class="place full ${g.some((id) => opts.includes(id)) ? "open" : ""}">${lap(g, (id) => { const c = has("hold", id) + has("landed", id); return opts.includes(id) ? tap(id, "pick", c + "hot") : onto === i + 1 ? tap(id, "onto", c + "hot") : face(id, c + has("hot", id)); })}</div>`;
  }).join("")}<div class="deck" role="img" aria-label="Deck, ${s.deck.length} cards left">${back()}<span class="n">${o.hideCount ? "" : s.deck.length}</span></div></div>`;
}
/* Two cards match: offer them side by side, large enough to tap on a phone. */
const pickHTML = (s, lead) => `<p>${lead ? lead + " " : ""}<b>Two cards match.</b> Which one do you want?</p>${choiceHTML(s.pend.options, "pick")}`;
const choiceHTML = (ids, act) => `<div class="choice">${ids.map((id) => `<button type="button" class="card" data-act="${act}" data-pk="${id}" aria-label="Take the ${label(id)}">${img(id)}</button>`).join("")}</div>`;
function handHTML(s, o) {
  const mv = E.moves(Object.assign({}, s, { turn: 0 }));
  return `<div class="hand ${s.hands[0].length > 7 ? "many" : ""}" style="--n:${Math.max(s.hands[0].length, 5)}">${s.hands[0].map((id) => {
    const can = o.assist && mv.find((m) => m.id === id).hits > 0;
    return tap(id, "hand", (can ? "can " : "") + (o.sel === id ? "sel hot" : o.show && o.show.includes(id) ? "hot" : ""), `aria-pressed="${o.sel === id}" ${o.lock ? "disabled" : ""}`);
  }).join("")}</div>`;
}
/* A pile is four groups in fixed places. With `goal`, labels count toward scoring. */
const GOAL = { gwang: 3, yeol: 5, tti: 5, pi: 10 };
function pileHTML(ids, hot, o) {
  o = o || {};
  return `<div class="pile">${Object.keys(TYPES).map((t) => {
    const g = ids.filter((i) => CARDS[i].type === t).sort((a, b) => CARDS[a].m - CARDS[b].m);
    const n = t === "pi" ? g.reduce((a, i) => a + CARDS[i].pi, 0) : g.length;
    return `<div class="grp ${o.goal && n >= GOAL[t] ? "met" : ""}"><span>${TYPES[t][0]} ${n}${o.goal && n < GOAL[t] ? `<em>/${GOAL[t]}</em>` : ""}</span><div>${lap(g, (i) => face(i, hot && hot.includes(i) ? "hot" : o.fresh && o.fresh.includes(i) ? "fresh" : ""))}</div></div>`;
  }).join("")}</div>`;
}
/* Redraw, then slide every card from where it was. */
function redraw(el, html, slow) {
  const was = {};
  $$("[data-id]", el).forEach((c) => { was[c.dataset.id] = c.getBoundingClientRect(); });
  const f = document.activeElement, key = f && el.contains(f) ? f.dataset.id || f.id : null;
  el.innerHTML = html;
  if (key) { const t = $(`button[data-id="${key}"]`, el) || document.getElementById(key); if (t) t.focus({ preventScroll: true }); }
  if (calm) return;
  $$("[data-id]", el).forEach((c) => {
    const a = was[c.dataset.id];
    if (!a || !a.width || c.classList.contains("hold")) return; // a held card arrives by slap()
    const b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) + Math.abs(dy) < 3) return;
    c.style.zIndex = 6;
    c.animate([{ transformOrigin: "0 0", transform: `translate(${dx}px,${dy}px) scale(${a.width / b.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: (slow ? 620 : 340) * pace, easing: slow ? "cubic-bezier(.45,0,.2,1)" : "cubic-bezier(.2,.8,.2,1)" })
      .finished.then(() => { c.style.zIndex = ""; }, () => {});
  });
}
/* The slap. A card is picked up, grows toward you, hangs for a beat, then comes
   down hard on its match. With no match it is only set down. Face-down cards
   turn over in the air. The real card waits, hidden, where the slap will land. */
const BIG = 2.6, TILT = 5;
const spot = (el) => { const r = el && el.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth } : null; };
const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
async function slap(root, id, from, o) {
  const card = () => $(`.floor [data-id="${id}"]`, root), to = spot(card());
  if (!calm && from && to) {
    const W = to.w * BIG, H = W * 168.2 / 103.2;
    const up = { x: within(to.x, W / 2 + 10, innerWidth - W / 2 - 10), y: within(to.y - H * .1, H / 2 + 58, innerHeight - H / 2 - 10) };
    const lift = 460 * pace, hang = (o.turn ? 620 : 380) * pace, drop = (o.hit ? 120 : 300) * pace, all = lift + hang + drop;
    const f = document.createElement("div");
    f.className = "fly"; f.style.cssText = `width:${W}px;margin:${-H / 2}px 0 0 ${-W / 2}px`;
    f.innerHTML = `<div>${img(id)}${o.turn ? img("back") : ""}</div>`;
    const pose = (p, scale, deg) => `translate(${p.x}px,${p.y}px) scale(${scale}) rotate(${deg}deg)`;
    document.body.append(f);
    const run = f.animate([
      { transform: pose(from, from.w / W, 0), easing: "cubic-bezier(.2,.75,.3,1)" },
      { transform: pose(up, 1, -4), offset: lift / all, easing: "ease-in-out" },
      { transform: pose({ x: up.x, y: up.y - 14 }, 1.07, -7), offset: (lift + hang) / all, easing: o.hit ? "cubic-bezier(.7,0,1,.7)" : "ease-in-out" },
      { transform: pose(to, 1 / BIG, o.hit ? TILT : 0) },
    ], { duration: all, delay: o.delay || 0, fill: "both" });
    if (o.turn) f.firstChild.animate([{ transform: "rotateY(180deg)" }, { transform: "rotateY(180deg)", offset: lift * .75 / all, easing: "ease-in-out" }, { transform: "rotateY(0deg)", offset: (lift + hang * .45) / all }, { transform: "rotateY(0deg)" }], { duration: all, delay: o.delay || 0, fill: "both" });
    await Promise.race([run.finished.catch(() => {}), new Promise((done) => setTimeout(done, all + (o.delay || 0) + 400))]);
    f.remove();
  }
  const c = card();
  if (!c) return;
  c.classList.remove("hold");
  if (calm || !o.hit || !to) return;
  const ring = document.createElement("div");
  ring.className = "slam"; ring.style.cssText = `left:${to.x}px;top:${to.y}px;--w:${to.w}px`;
  document.body.append(ring);
  ring.animate([{ transform: "translate(-50%,-50%) scale(.7)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(2)", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.1,.7,.3,1)" }).finished.then(() => ring.remove(), () => ring.remove());
  c.closest(".floor").animate([{ transform: "none" }, { transform: "translate(-3px,5px)" }, { transform: "translate(2px,-3px)" }, { transform: "none" }], { duration: 190 });
  $$("[data-id]", c.closest(".place")).forEach((x) => { if (x !== c) x.animate([{ transform: "scale(.9) rotate(-5deg)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); });
}
/* ui: { el, draw(opts, slow), pick() -> Promise<id>, live() -> still the current game } */
async function runTurn(s, mv, ui) {
  const p = s.turn, me = p === 0, el = ui.el;
  const m = mv.id ? CARDS[mv.id].m : 0, met = m ? E.onFloor(s, m).length : 0;
  const ids = !m ? [] : mv.bomb ? s.hands[p].filter((id) => CARDS[id].m === m) : [mv.id];
  const from = ids.map((id) => spot($(me ? `.hand [data-id="${id}"]` : `.foe[data-p="${p}"] .backs i:last-child .card`, el)));
  E.play(s, mv.id, mv);
  if (s.phase === "pick" && !me) E.pick(s, E.choosePick(s));
  else if (s.phase === "pick" && s.pend.options.includes(mv.to)) E.pick(s, mv.to);
  const landed = met ? ids.slice() : [];
  if (ids.length) {
    ui.draw({ lock: true, hold: ids.slice(), landed });
    await Promise.all(ids.map((id, i) => slap(el, id, from[i], { turn: !me, hit: met > 0, delay: i * 170 * pace })));
    if (!ui.live()) return null;
  }
  if (s.phase === "pick") {
    ui.draw({ lock: true, pick: true, landed });
    E.pick(s, await ui.pick("play"));
    if (!ui.live()) return null;
  }
  ui.draw({ lock: true, landed });
  await wait(ids.length ? 650 : 150);
  if (!ui.live()) return null;
  const top = spot($(".deck .card", el)), d = E.flip(s), hit = s.pend.dBefore > 0;
  if (hit) landed.push(d);
  if (s.phase === "pickFlip" && !me) E.pick(s, E.choosePick(s));
  ui.draw({ lock: true, hold: [d], landed });
  await slap(el, d, top, { turn: true, hit });
  if (!ui.live()) return null;
  if (s.phase === "pickFlip") {
    ui.draw({ lock: true, pick: true, landed });
    E.pick(s, await ui.pick("flip"));
    if (!ui.live()) return null;
  }
  ui.draw({ lock: true, landed });
  await wait(650);
  if (!ui.live()) return null;
  const r = E.settle(s);
  r.flipped = d;
  if (r.take.length) { // ring what was won, then sweep it into the pile
    r.take.forEach((id) => { const c = $(`.floor [data-id="${id}"]`, el); if (c) c.classList.add("won"); });
    await wait(800);
    if (!ui.live()) return null;
  }
  ui.draw({ lock: true, told: `${NAME[p]} ${r.take.length ? `took ${haul(r.take)}` : "took nothing"}.${r.stolen.length ? ` Stole ${r.stolen.length} junk.` : ""}` }, true);
  await wait(r.take.length ? 1000 : 700);
  return ui.live() ? r : null;
}
const say = (t) => { $("#live").textContent = t; };

/* ---------- practice ---------- */
const DRILLS = [["match", "Match the month"], ["hands", "Practice hands"], ["count", "Count the pile"], ["call", "Go or stop"]];
const prog = store.get("progress", { best: 0, done: [], missed: {}, counted: 0, calls: 0 });
const saveProg = () => store.set("progress", prog);
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const drillEl = $("#drill");
let drill = null, D = {};
$("#tabs").innerHTML = DRILLS.map((d) => `<a href="#practice-${d[0]}" data-d="${d[0]}">${d[1]}</a>`).join("");
function openDrill(name) {
  drill = name;
  $$("#tabs a").forEach((a) => a.dataset.d === name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  D = { token: {} };
  ({ match: newMatch, hands: () => newHand(nextHand()), count: newCount, call: newCall })[name]();
}

/* 1. match the month */
let streak = 0;
function newMatch() {
  const pool = Array.from({ length: 12 }, (_, i) => i + 1);
  const m = Math.random() < .45 && Object.keys(prog.missed).length ? +rand(Object.keys(prog.missed)) : rand(pool.filter((x) => x !== D.m));
  const target = `${m}-${1 + Math.floor(Math.random() * 4)}`;
  const none = Math.random() < .15;
  const ms = E.shuffle(pool.filter((x) => x !== m)).slice(0, none ? 6 : 5);
  const opts = ms.map((x) => `${x}-${1 + Math.floor(Math.random() * 4)}`);
  if (!none) opts.push(rand(E.IDS.filter((i) => CARDS[i].m === m && i !== target)));
  D = { token: {}, m, target, none, opts: E.shuffle(opts), ans: null };
  drawMatch();
}
function drawMatch() {
  const a = D.ans, right = a && (a === "none" ? D.none : CARDS[a].m === D.m), good = D.opts.find((i) => CARDS[i].m === D.m);
  let msg = `<p>Which floor card can it take?</p><div class="acts2"><button type="button" class="btn quiet" data-act="matchnone">Nothing matches</button></div>`;
  if (a) {
    const m = MONTHS[D.m - 1], is = `${m[0]} is ${m[1].toLowerCase()}, <span lang="ko">${m[2]}</span> ${m[3]}.`;
    msg = `<p><b>${right ? "Right." : "Not quite."}</b> ${is} ${D.none ? "None of these cards share that month, so it would stay on the floor." : right ? "" : a === "none" ? `The ${label(good)} was there to take.` : `You picked ${mon(a)[0]}, ${mon(a)[1].toLowerCase()}.`}</p><button type="button" class="btn" id="nx" data-act="matchnext">Next card</button>`;
  }
  drillEl.innerHTML = `<div class="dh"><div><h2>Match the month</h2><p>The first skill, and the one that makes everything else easy. Months you miss come back more often.</p></div><p class="tally">Streak ${streak}, best ${prog.best}</p></div>
  <div class="match"><div class="target">${face(D.target)}<span class="tag">Your card</span></div><div class="opts">${D.opts.map((id) => `<div>${tap(id, "matchpick", a ? (id === good ? "hot" : "dim") : "", a ? "disabled" : "")}<span class="tag">${a ? mon(id)[0] : ""}</span></div>`).join("")}</div></div><div class="say">${msg}</div>`;
  if (a) { $("#nx").focus({ preventScroll: true }); say(right ? "Right" : "Not quite"); }
}
function answerMatch(id) {
  D.ans = id;
  if (id === "none" ? D.none : CARDS[id].m === D.m) {
    streak++; prog.best = Math.max(prog.best, streak);
    if (prog.missed[D.m] && --prog.missed[D.m] < 1) delete prog.missed[D.m];
  } else { streak = 0; prog.missed[D.m] = 2; }
  saveProg(); drawMatch();
}

/* 2. practice hands: rigged tables on the real engine */
const HANDS = [
  { t: "Make a match", goal: "Take the ribbon with writing on it.", floor: ["3-2", "5-3", "8-3", "10-4"], hand: ["3-3", "7-3", "12-3"], top: "1-3", ok: "3-3",
    no: "That month has nothing on the floor. Look for the plant behind the ribbon.", end: "Both cherry blossoms are yours. The flip, a January pine, matched nothing, so it stays on the floor for whoever wants it." },
  { t: "Nothing matches", goal: "None of your cards match the floor. You still have to play one. Give away the least useful.", floor: ["2-3", "6-4", "9-3"], hand: ["1-1", "4-3"], top: "11-3", ok: "4-3",
    no: "That is a bright. Throw it down and the other player may pick it up.", end: "Plain junk is the cheapest thing to give away. Now both your wisteria and the flipped paulownia sit on the floor." },
  { t: "Choose between two", goal: "Two August cards are on the floor. Play yours, then pick the better one.", floor: ["8-1", "8-4", "5-3"], hand: ["2-4", "8-3"], top: "10-3", ok: "8-3", take: "8-1",
    no: "That does not match August. Find the bare black hill.", noTake: "That works, but it leaves the bright moon for the other player.", end: "Always look at what you take and what you leave behind. You got a bright, and left only junk." },
  { t: "A lucky flip", goal: "Nothing matches, so throw your junk and watch the deck.", floor: ["6-4", "12-3", "9-4"], hand: ["4-3", "11-1"], top: "4-1", ok: "4-3",
    no: "Keep the phoenix. It is a bright.", end: "That is jjok, 쪽. The deck gave you the partner of the card you just threw. You take both, and steal one junk." },
  { t: "Stuck", goal: "Take the butterflies.", floor: ["6-1", "2-3", "10-3"], hand: ["1-4", "6-3"], top: "6-2", ok: "6-3",
    no: "Butterflies sit on the June peony.", end: "That is ppeok, 뻑. You flipped a third peony, so all three are stuck on the floor and you take nothing. Whoever holds the fourth gets everything." },
  { t: "Clear the stack", goal: "Those three peonies are still stuck. You hold the fourth.", floor: ["6-1", "6-3", "6-2", "2-3"], hand: ["2-4", "6-4"], top: "9-4", ok: "6-4",
    no: "That is a match, but there is a far bigger prize on the floor.", end: "Four cards in one turn, plus a stolen junk. When a stack is waiting, hold on to that month." },
  { t: "All four", goal: "Two maples are on the floor. Take the deer.", floor: ["10-1", "10-3", "4-4"], hand: ["1-4", "10-4"], top: "10-2", ok: "10-4", take: "10-1",
    no: "The deer stands among October maples.", noTake: "Aim for the deer. Junk can wait.", end: "That is ttadak, 따닥. You played on a pair, then flipped the last maple. All four are yours, plus a stolen junk." },
  { t: "Sweep the floor", goal: "Only two cards are left on the floor. Take the bridge.", floor: ["5-1", "7-2"], hand: ["5-3", "9-4"], top: "7-3", ok: "5-3",
    no: "The bridge crosses the May irises.", end: "That is ssakssuri, 싹쓸이. Your card took one, the flip took the other, and the floor is empty. That steals a junk too." },
  { t: "Drop a bomb", goal: "You hold three paulownias and the fourth is on the floor. Choose one, then play it as a bomb.", floor: ["11-1", "3-3"], hand: ["1-3", "11-2", "11-3", "11-4"], top: "8-4", ok: "11-*", special: "bomb",
    no: "Pick one of your three November cards.", noSpecial: "That works as a normal match. Play it as a bomb instead and you take all four at once.", end: "Poktan, 폭탄. Four cards, a stolen junk, and your winnings double. You are now short of cards, so you may flip without playing on two later turns." },
  { t: "Shake", goal: "You hold three bush clovers and none are on the floor. Show them before you play one, to double this hand.", floor: ["2-4", "9-3"], hand: ["2-3", "7-1", "7-3", "7-4"], top: "1-3", ok: "7-*", special: "shake",
    no: "Pick one of your July cards.", noSpecial: "You played it quietly. Use “Shake and play” to show the three and double the hand.", end: "Heundeulgi, 흔들기. If you win, everything doubles. The cost: the other player now knows three of your cards." },
];
const nextHand = () => { const i = HANDS.findIndex((_, k) => !prog.done.includes(k)); return i < 0 ? 0 : i; };
function newHand(i) {
  const h = HANDS[i];
  const used = new Set(h.floor.concat(h.hand, h.top));
  const oppPile = IDS.filter((x) => CARDS[x].type === "pi" && CARDS[x].pi === 1 && !used.has(x)).slice(-4);
  const rest = IDS.filter((x) => !used.has(x) && !oppPile.includes(x));
  D = { token: {}, i, h, sel: null, msg: "", state: "try", s: E.blank({ floor: h.floor.slice(), hands: [h.hand.slice(), rest.slice(0, 3)], deck: rest.slice(3, 9).concat(h.top), cap: [[], oppPile] }), o: {} };
  drawHand();
}
const fits = (h, id) => h.ok.endsWith("*") ? id.startsWith(h.ok.slice(0, -1)) : h.ok === id;
function drawHand(o, slow) {
  const { s, h, i } = D;
  if (o) D.o = o;
  let msg = D.msg ? `<p>${D.msg}</p>` : `<p>${s.hands[0].length ? "Tap a card in your hand." : ""}</p>`;
  if (D.state === "pick") msg = pickHTML(s);
  else if (D.state === "try" && D.sel) msg = playButtons(s, D.sel, D.msg);
  else if (D.state === "retry") msg = `<p>${D.msg}</p><button type="button" class="btn" id="nx" data-act="handagain">Try again</button>`;
  else if (D.state === "done") msg = `<p>${D.msg}</p><div class="acts2">${i + 1 < HANDS.length ? `<button type="button" class="btn" id="nx" data-act="hand-to" data-i="${i + 1}">Next: ${HANDS[i + 1].t.toLowerCase()}</button>` : `<a class="btn" id="nx" href="#practice-count">Next: count the pile</a>`}<button type="button" class="btn quiet" data-act="handagain">Replay</button></div>`;
  redraw(drillEl, `<div class="dh"><div><h2>${h.t}</h2><p>${h.goal}</p></div><div class="dots" role="group" aria-label="Practice hands">${HANDS.map((x, k) => `<button type="button" data-act="hand-to" data-i="${k}" class="${prog.done.includes(k) ? "done" : ""}" ${k === i ? "aria-current=\"step\"" : ""} aria-label="${k + 1}. ${x.t}${prog.done.includes(k) ? ", done" : ""}">${k + 1}</button>`).join("")}</div></div>
  <div class="board table">${floorHTML(s, Object.assign({ hideCount: true, hot: hotFor(s, D.sel) }, D.o))}<div class="say">${msg}</div>${handHTML(s, { sel: D.sel, lock: D.state !== "try", assist: false })}<div class="seat"><div class="who"><b>Your pile</b></div>${pileHTML(s.cap[0])}</div></div>`, slow);
}
const hotFor = (s, sel) => sel ? E.onFloor(s, CARDS[sel].m) : [];
/* What tapping a hand card offers: said in words, then the way(s) to play it. */
function playButtons(s, id, lead, direct) {
  const mv = E.moves(Object.assign({}, s, { turn: 0 })).find((m) => m.id === id), hits = E.onFloor(s, CARDS[id].m), two = direct && hits.length === 2;
  const what = !hits.length ? "Matches nothing here, so it will stay on the floor." : hits.length === 1 ? `Matches the ${label(hits[0])}.` : hits.length === 2 ? (two ? "Matches two cards. Which one do you want?" : "Matches two cards. You will choose one.") : "Takes the whole stack of three.";
  const btn = (how, text, quiet) => `<button type="button" class="btn ${quiet ? "quiet" : ""}" data-act="go-play" data-how="${how}">${text}</button>`;
  return `<p>${lead && !direct ? lead + " " : ""}<b>${label(id)}.</b> ${lead && direct ? lead : what}</p>${two ? choiceHTML(hits, "onto") : `<div class="acts2">${mv.bomb ? btn("bomb", "Bomb with all three") : ""}${mv.shake ? btn("shake", "Shake and play") : ""}${btn("", "Play this card", mv.bomb || mv.shake)}</div>`}`;
}
async function playHand(how) {
  const { h, s, sel, token } = D;
  pace = 1;
  if (!fits(h, sel)) { D.msg = h.no; D.sel = null; say(h.no); return drawHand(); }
  if (h.special && how !== h.special) { D.msg = h.noSpecial; say(h.noSpecial); return drawHand(); }
  D.state = "busy"; D.sel = null; D.msg = "";
  let took = null;
  const ui = {
    live: () => D.token === token && drill === "hands",
    el: drillEl,
    draw: (o, slow) => { D.state = o.pick ? "pick" : "busy"; drawHand(o, slow); },
    pick: () => new Promise((r) => { D.pick = (id) => { took = took || id; r(id); }; }),
  };
  const r = await runTurn(s, { id: sel, [how || "plain"]: true }, ui);
  if (!r) return;
  D.o = {};
  if (h.take && took !== h.take) { D.state = "retry"; D.msg = h.noTake; }
  else { D.state = "done"; D.msg = h.end.replace(/([가-힣]+)/g, '<span lang="ko">$1</span>'); if (!prog.done.includes(D.i)) prog.done.push(D.i); saveProg(); }
  say(D.msg.replace(/<[^>]+>/g, ""));
  drawHand();
  const n = $("#nx"); if (n) n.focus({ preventScroll: true });
}

/* 3. count a pile from a real, simulated hand */
function newCount() {
  let ids, sc;
  do {
    const s = E.deal(0); let t = 8 + Math.floor(Math.random() * 13);
    while (!s.over && t-- > 0) E.auto(s);
    ids = s.cap[Math.random() < .5 ? 0 : 1]; sc = E.score(ids);
  } while (sc.total < 1 || sc.total > 16 || ids.length < 8 || (sc.lines.length === 1 && Math.random() < .5));
  const c = new Set([sc.total]);
  while (c.size < 4) c.add(Math.max(0, sc.total + Math.floor(Math.random() * 9) - 4));
  D = { token: {}, ids, sc, opts: [...c].sort((a, b) => a - b), ans: null };
  drawCount();
}
function drawCount() {
  const { sc, ans } = D, right = ans === sc.total;
  drillEl.innerHTML = `<div class="dh"><div><h2>Count the pile</h2><p>A pile from a simulated hand. How many points is it worth?</p></div><p class="tally">${prog.counted} counted right</p></div>
  <div class="board" style="--pw:clamp(40px,5vw,66px)">${pileHTML(D.ids, ans === null ? [] : sc.lines.filter((l) => l.key !== "pi").flatMap((l) => l.cards))}</div>
  <div class="say">${ans === null ? `<div class="acts2">${D.opts.map((n) => `<button type="button" class="btn quiet" data-act="count" data-n="${n}">${plural(n, "point")}</button>`).join("")}</div>`
    : `<div style="flex:1 1 320px"><p><b>${right ? "Right" : `Not ${ans}`}, it is ${plural(sc.total, "point")}.</b>${sc.cupAsPi ? " The sake cup counts as double junk here, because that scores more." : ""}</p><ul class="bill">${sc.lines.map((l) => `<li><span>${l.name}</span><b>${l.pts}</b></li>`).join("")}</ul></div><button type="button" class="btn" id="nx" data-act="countnext">Next pile</button>`}</div>`;
  if (ans !== null) { $("#nx").focus({ preventScroll: true }); say(right ? "Right" : `It is ${sc.total}`); }
}

/* 4. go or stop, judged by playing the rest of the hand out many times */
function newCall() {
  let s;
  do { s = E.deal(0); while (!s.over && !(s.phase === "call" && s.turn === 0)) { if (s.phase === "call") E.call(s, true); else E.auto(s); } } while (s.over);
  D = { token: {}, s, ans: null };
  drawCall();
}
function oddsHTML(r) {
  const pc = (n) => Math.round(n / r.n * 100), lose = 100 - pc(r.win) - pc(r.draw), f = (x) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(1);
  return `<div class="odds"><div class="bar" role="img" aria-label="Win ${pc(r.win)} percent, draw ${pc(r.draw)} percent, lose ${lose} percent"><span class="w" style="width:${pc(r.win)}%">Win ${pc(r.win)}%</span><span class="d" style="width:${pc(r.draw)}%">${pc(r.draw) > 11 ? `Draw ${pc(r.draw)}%` : ""}</span><span class="l" style="width:${lose}%">${lose > 11 ? `Lose ${lose}%` : ""}</span></div><p>Stopping pays <b>${r.stop}</b>. Going averaged <b>${f(r.avg)}</b> over ${r.n} simulated endings.</p></div>`;
}
const verdict = (r) => Math.abs(r.avg - r.stop) < Math.max(1.2, r.stop * .1) ? "close" : r.better;
function drawCall() {
  const { s, ans, r } = D, me = E.score(s.cap[0]), op = E.score(s.cap[1]);
  let msg = `<p>You have <b>${me.total} points</b>${s.go[0] ? ` and already said go ${s.go[0] === 1 ? "once" : s.go[0] + " times"}` : ""}. ${plural(E.left(s, 0), "turn")} left. The computer has ${plural(op.total, "point")}${s.go[1] ? " and has said go" : ""}.</p><div class="acts2"><button type="button" class="btn" data-act="callans" data-go="1">Go</button><button type="button" class="btn" data-act="callans" data-go="">Stop</button></div>`;
  if (ans) {
    const v = verdict(r);
    msg = oddsHTML(r) + `<div style="flex:1 1 260px"><p><b>${v === "close" ? "Too close to call." : v === ans ? `Good ${v}.` : `The numbers prefer ${v}.`}</b> ${v === "close" ? "Either choice is reasonable here." : v === "go" ? "The extra points outweigh the times it goes wrong." : "Losing after a go costs double, and it happens often enough to matter."}</p><p style="margin-top:12px"><button type="button" class="btn" id="nx" data-act="callnext">Next situation</button></p></div>`;
  }
  drillEl.innerHTML = `<div class="dh"><div><h2>Go or stop?</h2><p>Make the call, then see how it turns out when the rest of the hand is played ${400} times with the hidden cards reshuffled.</p></div></div>
  <div class="board"><div class="piles2"><div><b>Your pile</b>${pileHTML(s.cap[0])}</div><div><b>Computer’s pile</b>${pileHTML(s.cap[1])}</div><div><b>Your hand</b><div class="row" style="--lap:0">${s.hands[0].map((i) => face(i)).join("")}</div></div><div><b>Floor</b><div class="row" style="--lap:0">${s.floor.map((i) => face(i)).join("")}</div></div></div></div><div class="say">${msg}</div>`;
  if (ans) { $("#nx").focus({ preventScroll: true }); say(verdict(r)); }
}

/* ---------- the full game: you against one opponent, or two ---------- */
const gameEl = $("#game");
const WHO = [["나", "You"], ["할머니", "Halmoni"], ["삼촌", "Samchon"]];
const NAME = WHO.map((w) => w[1]);
const freshU = () => ({ o: {}, sel: null, hint: null, busy: false, token: {}, shout: null, odds: null, show: null });
let G = null, U = freshU(), logOpen = false;
const slot = (n) => n === 3 ? "game3" : "game"; // each table keeps its own hand and totals
const saveGame = () => store.set(slot(G.s.hands.length), G);
function loadGame(n) {
  const g = store.get(slot(n), null);
  if (!g || !g.s || g.s.hands.length !== n || !["play", "call", "over"].includes(g.s.phase)) return null; // only settled positions can be resumed
  if (!g.tot) g.tot = [g.net || 0, -(g.net || 0)]; // saved by the first version
  g.last = g.last || []; g.fresh = g.fresh || [];
  if (g.s.over && g.s.over.winner >= 0 && !g.s.over.bill.pays) g.s.over.bill = E.settleUp(g.s, g.s.over.winner);
  return g;
}
const toTop = () => scrollTo({ top: 0, behavior: "instant" });
function openTable(n) {
  toTop();
  store.set("seats", n);
  G = loadGame(n); U = freshU();
  if (!G) return newRound(0, 1, n);
  drawGame(); nextMove();
}
function newRound(first, carry, n) {
  toTop();
  let s = E.deal(first, carry, n);
  while (!G && s.over) s = E.deal(first, carry, n); // never open a first game on an instant win
  G = { s, tot: G ? G.tot : Array(n).fill(0), hands: G ? G.hands : 0, log: [], last: [], fresh: [], assist: G ? G.assist : true, fast: G ? G.fast : false, paid: false };
  U = freshU();
  settleRound(); saveGame(); drawGame(); nextMove();
}
function settleRound() {
  if (!G.s.over || G.paid) return;
  G.paid = true; G.hands++;
  E.nets(G.s).forEach((x, p) => { G.tot[p] += x; });
}
/* "January crane and 3 junk": name what matters, count the rest. */
function haul(ids) {
  const plain = ids.filter((i) => CARDS[i].pi === 1), rest = ids.filter((i) => CARDS[i].pi !== 1).map(label);
  return list(plain.length ? rest.concat(`${plain.length} junk`) : rest);
}
const signed = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);

/* Choosing the table: each option is a picture of the seats. */
function drawSetup() {
  toTop();
  G = null; U = freshU();
  const fan = (n, cls, name) => `<div class="fan2 ${cls}"><span>${name}</span><div>${Array.from({ length: n }, back).join("")}</div></div>`;
  const mine = (ids) => `<div class="fan2 me"><div>${ids.map((id) => `<span class="card">${img(id)}</span>`).join("")}</div><span>You</span></div>`;
  const opt = (n, title, ko, text) => {
    const g = loadGame(n);
    return `<button type="button" class="tbl" data-act="seats" data-n="${n}"><span class="pic">${n === 2 ? fan(5, "top", "Halmoni") : fan(4, "left", "Samchon") + fan(4, "right", "Halmoni")}<span class="deck">${back()}</span>${mine(n === 2 ? ["1-1", "2-2", "6-1", "8-1", "10-1"] : ["3-1", "4-1", "9-2", "12-1"])}</span><h3>${title} <span lang="ko">${ko}</span></h3><p>${text}</p><span class="btn">${g ? "Continue" : "Deal"}</span>${g ? `<small>${g.hands ? `You are at ${signed(g.tot[0])} after ${plural(g.hands, "hand")}` : "First hand in progress"}</small>` : ""}</button>`;
  };
  gameEl.className = "";
  gameEl.innerHTML = `<div class="setup wrap"><h2>Who’s at the table?</h2><div class="tables">${opt(2, "One on one", "맞고", "You and Halmoni. Ten cards each, and you can call go or stop at 7 points.")}${opt(3, "Three players", "고스톱", "You, Halmoni and Samchon. Seven cards each, and you can call at 3 points, so hands are quick.")}</div></div>`;
}

/* The sets as pictures: who holds what, and what can still be finished. */
function setsHTML(s) {
  const holder = (id) => s.cap.findIndex((c) => c.includes(id));
  const mini = (id) => { const h = holder(id); return `<i class="${h < 0 ? "free" : h ? "" : "mine"}"><span class="card">${img(id)}</span></i>`; };
  const line = (key, name, ko, ids, text, dead) => `<button type="button" class="set ${dead ? "dead" : ""}" data-act="set" data-k="${key}" aria-pressed="${U.show === key}"><span><b>${name}</b> <span lang="ko">${ko}</span><small>${text}</small></span><span class="minis">${ids.map(mini).join("")}</span></button>`;
  const brights = IDS.filter((i) => CARDS[i].type === "gwang");
  const held = (ids) => s.cap.map((c, p) => [p, ids.filter((i) => c.includes(i)).length]).filter((x) => x[1]);
  const b = held(brights);
  return line("gwang", "Brights", "광", brights, b.length ? b.map((x) => `${NAME[x[0]]} ${x[1]}`).join(", ") : "Three or more") + Object.entries(SETS).map(([k, x]) => {
    const h = held(x.ids), one = h.length === 1;
    return line(k, x.name, x.ko, x.ids, !h.length ? `${x.pts} points` : !one ? "Blocked" : h[0][1] === 3 ? `${NAME[h[0][0]]} +${x.pts}` : `${NAME[h[0][0]]} ${h[0][1]} of 3`, h.length > 1);
  }).join("");
}
const setCards = (k) => k === "gwang" ? IDS.filter((i) => CARDS[i].type === "gwang") : SETS[k].ids;

/* One strip under the table does all the talking, so nothing covers the cards. */
function askHTML(s) {
  const three = s.hands.length > 2;
  if (U.shout) return `<div class="voice"><span class="big" lang="ko">${U.shout[0]}</span><p><b>${U.shout[1]}.</b> ${U.shout[2]}</p></div>`;
  if (U.o.pick) return pickHTML(s, U.pickWhat === "flip" ? `You flipped the ${label(s.pend.d)}.` : "");
  if (U.busy || s.turn !== 0) {
    const q = s.pend, who = NAME[s.turn];
    if (U.o.told) return `<p>${U.o.told}</p>`;
    return `<p>${q && q.d && U.o.hold ? `${who} ${s.turn ? "flips" : "flip"} the top card.` : q && q.d ? `${who} flipped the <b>${label(q.d)}</b>.` : q && q.played.length ? `${who} played the <b>${label(q.played[0])}</b>.` : s.turn ? `${U.told ? U.told + " " : ""}${who} is choosing.` : ""}</p>`;
  }
  if (s.phase === "call") {
    const bill = E.settleUp(s, 0), t = E.left(s, 0);
    return `${U.odds ? oddsHTML(U.odds) : `<p><b>You have ${plural(E.score(s.cap[0]).total, "point")}.</b> ${three ? "If someone else wins after you say go, you pay for both players." : "If you say go and lose, you pay double."}</p>`}
    <div class="acts2"><button type="button" class="btn call" data-act="call" data-go="1"><span class="big" lang="ko">고</span><span>Go<small>${plural(t, "more turn")}</small></span></button><button type="button" class="btn call" data-act="call" data-go=""><span class="big" lang="ko">스톱</span><span>Stop<small>collect ${bill.total}</small></span></button>${U.odds ? "" : `<button type="button" class="btn quiet" data-act="odds">Show the odds</button>`}</div>`;
  }
  const free = s.free[0] ? `<button type="button" class="btn quiet" data-act="freeflip">Flip without playing (${s.free[0]} left)</button>` : "";
  const hint = `<button type="button" class="btn quiet" id="hintb" data-act="hint">Hint</button>`;
  if (U.sel) return playButtons(s, U.sel, U.hint, true) + (U.hint ? "" : hint);
  if (U.hint) return `<p>${U.hint}</p>${free}`;
  const any = E.moves(s).some((m) => m.hits);
  return `<p><b>Your turn.</b> ${!s.hands[0].length ? "You are out of cards, so flip one." : any ? (G.assist ? "Cards with a pink bar match the floor." : "Choose a card to play.") : "Nothing matches, so choose a card to give up."}</p>${s.hands[0].length ? hint : ""}${free}`;
}
function endHTML(s) {
  const o = s.over, next = `<button type="button" class="btn" id="nx" data-act="round">Deal the next hand</button>`;
  if (o.winner < 0) return `<div class="end"><h3>A draw, <span lang="ko">나가리</span> nagari</h3><p>The cards ran out before anyone finished. The next hand counts ${s.carry * 2 > 2 ? s.carry * 2 + " times" : "double"}.</p>${next}</div>`;
  const b = o.bill, w = o.winner, minis = (ids) => `<span class="minis">${ids.map((id) => `<i><span class="card">${img(id)}</span></i>`).join("")}</span>`;
  const li = (name, val, pic) => `<li><span>${name}</span>${pic || ""}<b>${val}</b></li>`;
  const scored = s.chongtong ? li("Four of a month in the opening hand, chongtong", b.base) : b.lines.map((l) => li(l.name, l.pts, minis(l.cards))).join("");
  const why = (q) => q.mult.map((m) => m.key === "pi" ? `only ${m.n} junk, × 2` : m.key === "gwang" ? "no brights, × 2" : "had said go, × 2");
  const pays = b.pays.map((q) => {
    const notes = why(q), own = q.by === q.p;
    if (!own) notes.unshift(`${NAME[q.by]} had said go`);
    return li(`${own ? `${NAME[q.p]} ${q.p ? "pays" : "pay"}` : `${NAME[q.by]} also ${q.by ? "pays" : "pay"} ${q.p ? NAME[q.p] + "’s" : "your"} share`}${notes.length ? `<small>${notes.join(", ")}</small>` : ""}`, q.total);
  }).join("");
  return `<div class="end"><h3>${NAME[w]} ${w ? "wins" : "win"} ${plural(b.total, "point")}</h3><div class="bills"><div><h4>Scored</h4><ul class="bill">${scored}${b.steps.map((x) => li(x.name, "+" + x.add)).join("")}${b.mult.map((m) => li(m.name, "× " + m.x)).join("")}</ul></div><div><h4>Paid</h4><ul class="bill">${pays}</ul></div></div>${next}</div>`;
}
/* The hand is over once its last turn has been told: until then, stay at the table. */
const ended = () => G.s.over && !U.busy;
function seatHTML(s, p) {
  const sc = E.score(s.cap[p]).total, at = E.rules(s).call, now = !ended() && (U.actor ?? s.turn) === p, held = s.hands[p].length;
  const notes = [s.go[p] ? `${s.go[p]} go` : "", s.shake[p] ? `×${2 ** s.shake[p]}` : ""].filter(Boolean).join(", ");
  const pips = `<span class="pips" aria-hidden="true">${Array.from({ length: at }, (_, i) => `<i class="${i < sc ? "on" : ""}"></i>`).join("")}</span>`;
  return `<div class="seat ${p ? "foe" : "you"} ${now ? "now" : ""}" data-p="${p}" role="group" aria-label="${NAME[p]}: ${plural(sc, "point")}, can call at ${at}${p ? `, holds ${plural(held, "card")}` : ""}">
  <div class="who"><b><span lang="ko">${WHO[p][0]}</span> ${WHO[p][1]}</b><span class="pts"><span class="big">${sc}</span><span>${pips}${notes ? `<small>${notes}</small>` : ""}</span></span></div>${pileHTML(s.cap[p], U.show ? setCards(U.show) : null, { goal: true, fresh: G.fresh[p] })}
  ${p ? `<div class="backs">${s.hands[p].map((id) => ended() ? `<i><span class="card">${img(id)}</span></i>` : `<i>${back()}</i>`).join("")}</div><p class="did">${G.last[p] || ""}</p>` : ""}</div>`;
}
function drawGame(o, slow) {
  const s = G.s, n = s.hands.length, done = ended(); if (o) U.o = o;
  const my = s.phase === "play" && s.turn === 0 && !U.busy, show = U.show ? setCards(U.show) : [];
  gameEl.className = `game p${n} ${done ? "done" : ""}`;
  redraw(gameEl, `<div class="felt"><div class="foes">${n > 2 ? seatHTML(s, 2) : ""}${seatHTML(s, 1)}</div>${done ? endHTML(s) : `<div class="mid">${floorHTML(s, Object.assign({ hot: hotFor(s, U.sel).concat(show), sel: my ? U.sel : null }, U.o))}${U.shout ? `<span class="flash" lang="ko" aria-hidden="true">${U.shout[0]}</span>` : ""}</div>`}${seatHTML(s, 0)}${done ? "" : `<div class="ask">${askHTML(s)}</div>${handHTML(s, { sel: U.sel, lock: !my, assist: G.assist && my, show })}`}</div>
  <aside class="side" aria-label="Game information"><div><h3>Sets</h3><div class="sets">${setsHTML(s)}</div></div>
  <div><h3>Totals</h3><ul class="tot">${G.tot.map((t, p) => `<li><span>${NAME[p]}</span><b>${signed(t)}</b></li>`).join("")}</ul><p class="dimt">${G.hands ? `After ${plural(G.hands, "hand")}` : "First hand"}${s.carry > 1 ? `. This one counts ×${s.carry}` : ""}</p></div>
  <div class="opts2"><label><input type="checkbox" id="assist" ${G.assist ? "checked" : ""}> Mark cards that match</label><label><input type="checkbox" id="fast" ${G.fast ? "checked" : ""}> Faster turns</label></div>
  <details id="log" ${logOpen ? "open" : ""}><summary>What happened</summary><ol class="log" reversed>${G.log.slice(0, 12).map((l) => `<li>${l}</li>`).join("") || "<li>The first card has not been played.</li>"}</ol></details>
  <div class="acts2"><button type="button" class="btn quiet" data-act="setup">Change players</button><button type="button" class="btn quiet" data-act="restart">Start over</button></div></aside>`, slow);
  if (done && !U.focused) { U.focused = true; $("#nx").focus({ preventScroll: true }); }
}
function why(s, mv) {
  if (mv.flip) return "Use a free flip. Nothing you hold is worth playing yet, so keep your cards.";
  const f = E.onFloor(s, CARDS[mv.id].m);
  if (mv.bomb) return `Bomb your three ${mon(mv.id)[0]} cards: you take all four, steal junk and double the hand.`;
  if (!f.length) return `Nothing you hold matches. The ${label(mv.id)} is the least useful card to give away${mv.shake ? ", and you can shake first to double the hand" : ""}.`;
  const best = f.length === 2 ? [f.slice().sort((a, b) => E.value(s, 0, b) - E.value(s, 0, a))[0]] : f, got = best.concat(mv.id);
  const out = [`Take the ${list(best.map(label))}.`];
  for (const k in SETS) {
    const ids = SETS[k].ids, n = ids.filter((i) => got.includes(i)).length;
    if (!n) continue;
    const have = (p) => ids.filter((i) => s.cap[p].includes(i)).length, mine = have(0) + n, rival = E.foes(s, 0).find((p) => have(p) === 2);
    if (mine === 3) out.push(`That completes ${SETS[k].name} for ${SETS[k].pts} points.`);
    else if (rival) out.push(`That stops ${NAME[rival]}’s ${SETS[k].name}.`);
    else if (!E.foes(s, 0).some(have)) out.push(`That makes ${mine} of 3 for ${SETS[k].name}.`);
  }
  if (got.some((i) => CARDS[i].type === "gwang")) out.push("Brights are scarce, so take one when you can.");
  if (out.length === 1 && got.some((i) => CARDS[i].pi === 2)) out.push("Double junk counts as two toward your ten.");
  return out.join(" ");
}
async function takeTurn(mv) {
  const token = U.token, s = G.s, p = s.turn, three = s.hands.length > 2;
  Object.assign(U, { busy: true, actor: p, sel: null, hint: null, shout: null, odds: null, show: null });
  G.fresh[p] = []; pace = G.fast ? .45 : 1;
  const live = () => U.token === token;
  const ui = { el: gameEl, live, draw: drawGame, pick: (what) => new Promise((r) => { U.pickWhat = what; drawGame(); U.pick = r; }) };
  if (mv.shake) {
    U.shout = ["흔들기", "Heundeulgi, a shake", `${NAME[p]} showed three ${mon(mv.id)[0]} cards. The hand doubles if ${p ? NAME[p] + " wins" : "you win"}.`];
    drawGame({ lock: true }); await wait(2600); if (!live()) return; U.shout = null;
  }
  const r = await runTurn(s, mv, ui);
  if (!r) return;
  const got = r.take.length ? `took ${plural(r.take.length, "card")}` : "took nothing", stole = r.stolen.length ? ` Stole ${r.stolen.length} junk.` : "";
  const line = `${NAME[p]} ${mv.id ? `played ${label(mv.id)}` : "used a free flip"}, flipped ${label(r.flipped)} and ${got}.${stole}`;
  G.log.unshift(line); say(line);
  U.told = U.o.told;
  G.last[p] = r.take.length ? `Took ${haul(r.take)}.${stole}` : `Played ${mv.id ? label(mv.id) : "a free flip"}, took nothing.`;
  G.fresh[p] = r.take.concat(r.stolen);
  U.o = {};
  for (const [i, e] of r.events.entries()) {
    const x = EVENTS[e], loot = stole && i === r.events.length - 1 ? ` ${NAME[p]} stole ${r.stolen.length} junk${three && r.stolen.length > 1 ? " from the others" : ""}.` : "";
    U.shout = [x[0], x[1], `${NAME[p]} ${x[2]}${loot}`]; say(`${x[1]}. ${U.shout[2]}`);
    drawGame(); await wait(3000);
    if (!live()) return;
  }
  U.shout = null; U.busy = false; U.actor = null;
  settleRound(); saveGame(); drawGame(); nextMove();
}
async function nextMove() {
  if (!G) return;
  const s = G.s, token = U.token, p = s.turn;
  if (s.over || p === 0 || U.busy || document.body.dataset.view !== "play") return;
  pace = G.fast ? .45 : 1;
  U.busy = true; drawGame(); await wait(700);
  if (U.token !== token) return;
  U.busy = false;
  if (s.phase === "call") {
    const go = E.wantsGo(s), pts = E.score(s.cap[p]).total;
    E.call(s, go);
    G.log.unshift(`${NAME[p]} ${go ? "said go" : "stopped"} at ${plural(pts, "point")}.`);
    if (go) {
      U.shout = ["고", "Go", `${NAME[p]} has ${plural(pts, "point")} and plays on. ${s.hands.length > 2 ? `If someone else wins now, ${NAME[p]} pays for both losers.` : "If you reach 7 and stop, you win double."}`];
      say(U.shout[2]); U.busy = true; U.actor = p; drawGame(); await wait(3000);
      if (U.token !== token) return;
      U.shout = null; U.busy = false; U.actor = null;
    }
    settleRound(); saveGame(); drawGame(); return nextMove();
  }
  takeTurn(E.choose(s));
}

/* ---------- events ---------- */
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-act]");
  if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === "filter") { filter = b.dataset.f; chosen = filter === "all" ? "1-1" : null; drawDeck(); }
  else if (a === "show") { if (!FILTERS.find((f) => f[0] === filter)[3].includes(id)) filter = "all"; chosen = id; drawDeck(); if (b.closest("#fan")) location.hash = "cards"; }
  else if (a === "matchpick") answerMatch(id);
  else if (a === "matchnone") answerMatch("none");
  else if (a === "matchnext") newMatch();
  else if (a === "hand-to") newHand(+b.dataset.i);
  else if (a === "handagain") newHand(D.i);
  else if (a === "count") { D.ans = +b.dataset.n; if (D.ans === D.sc.total) { prog.counted++; saveProg(); } drawCount(); }
  else if (a === "countnext") newCount();
  else if (a === "callans") { D.r = E.simulateCall(D.s, 400); D.ans = b.dataset.go ? "go" : "stop"; drawCall(); }
  else if (a === "callnext") newCall();
  else if (a === "hand") {
    if (b.closest("#game")) { if (U.sel === id) { const mv = E.moves(G.s).find((m) => m.id === id); if (!mv.bomb && !mv.shake && mv.hits !== 2) return takeTurn({ id }); } if (U.sel !== id) U.hint = null; U.sel = id; U.show = null; drawGame(); }
    else { D.sel = id; D.msg = ""; drawHand(); }
  } else if (a === "go-play") {
    const how = b.dataset.how;
    if (b.closest("#game")) takeTurn({ id: U.sel, bomb: how === "bomb", shake: how === "shake" }); else playHand(how);
  } else if (a === "double") { const k = b.dataset.k; if (!doubled.delete(k)) doubled.add(k); drawBill(); }
  else if (a === "onto") takeTurn({ id: U.sel, to: b.dataset.pk || id });
  else if (a === "seats") openTable(+b.dataset.n);
  else if (a === "setup") drawSetup();
  else if (a === "set") { U.show = U.show === b.dataset.k ? null : b.dataset.k; drawGame(Object.assign({}, U.o)); }
  else if (a === "pick") { const id = b.dataset.pk || b.dataset.id, f = b.closest("#game") ? U : D, r = f.pick; f.pick = null; if (r) { f.o = Object.assign({}, f.o, { pick: false, hot: [id] }); r(id); } }
  else if (a === "freeflip") takeTurn({ id: null, flip: true });
  else if (a === "hint") { const mv = E.choose(G.s); U.sel = mv.id; U.hint = why(G.s, mv); say(U.hint); drawGame(); }
  else if (a === "odds") { U.odds = E.simulateCall(G.s, 400); drawGame(); }
  else if (a === "call") {
    const go = !!b.dataset.go, pts = E.score(G.s.cap[0]).total;
    E.call(G.s, go); U.odds = null; G.log.unshift(`You ${go ? "said go" : "stopped"} at ${plural(pts, "point")}.`);
    settleRound(); saveGame(); drawGame(); nextMove();
  } else if (a === "round") { const o = G.s.over; newRound(o.winner < 0 ? 0 : o.winner, o.winner < 0 ? G.s.carry * 2 : 1, G.s.hands.length); }
  else if (a === "restart") { const n = G.s.hands.length; G = null; newRound(0, 1, n); }
});
document.addEventListener("change", (e) => { 
  const k = e.target.id;
  if (k !== "assist" && k !== "fast") return;
  G[k] = e.target.checked; pace = G.fast ? .45 : 1;
  if (!U.busy) saveGame();
  drawGame();
});
document.addEventListener("toggle", (e) => { if (e.target.id === "log") logOpen = e.target.open; }, true);
/* Pointing at a card lights up its month everywhere on the table. */
gameEl.addEventListener("pointerover", (e) => {
  const c = e.target.closest("[data-id]"), m = c && G && G.assist && e.pointerType === "mouse" ? c.dataset.id.split("-")[0] : null;
  $$(".hand [data-id], .floor [data-id]", gameEl).forEach((x) => x.classList.toggle("peek", !!m && x !== c && x.dataset.id.split("-")[0] === m));
});

function route() {
  const h = location.hash.slice(1), view = h.startsWith("practice") ? "practice" : h === "play" ? "play" : "learn", was = document.body.dataset.view;
  document.body.dataset.view = view;
  $("#learn").hidden = view !== "learn"; $("#practice").hidden = view !== "practice"; $("#play").hidden = view !== "play";
  $$("nav a").forEach((a) => { const k = a.hash.slice(1); (k === h || (k === "practice" && view === "practice")) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  if (view === "practice") openDrill(DRILLS.some((d) => "practice-" + d[0] === h) ? h.slice(9) : "match"); else drill = null;
  if (view === "play") { const n = store.get("seats", 0); if (!G) { if (n) openTable(n); else drawSetup(); } else if (!U.busy) { drawGame(); nextMove(); } }
  if (view !== "learn") scrollTo(0, 0);
  else if (was !== "learn" && h) { const t = document.getElementById(h); if (t) t.scrollIntoView(); }
}
addEventListener("hashchange", route);
route();
}
