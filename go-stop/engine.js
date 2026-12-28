/* Go-Stop rules engine (two-player matgo). No DOM in here: the lessons, the
   simulator, the computer player and the full game all run on this file. */
(function (root) {
  "use strict";

  const T = (type, name, extra) => Object.assign({ type, name, pi: type === "pi" ? 1 : 0 }, extra);
  const P = () => T("pi", "junk");
  const DECK = [
    [T("gwang", "crane"), T("tti", "hongdan ribbon", { set: "hong" }), P(), P()],
    [T("yeol", "warbler", { set: "godori" }), T("tti", "hongdan ribbon", { set: "hong" }), P(), P()],
    [T("gwang", "curtain"), T("tti", "hongdan ribbon", { set: "hong" }), P(), P()],
    [T("yeol", "cuckoo", { set: "godori" }), T("tti", "chodan ribbon", { set: "cho" }), P(), P()],
    [T("yeol", "bridge"), T("tti", "chodan ribbon", { set: "cho" }), P(), P()],
    [T("yeol", "butterflies"), T("tti", "cheongdan ribbon", { set: "cheong" }), P(), P()],
    [T("yeol", "boar"), T("tti", "chodan ribbon", { set: "cho" }), P(), P()],
    [T("gwang", "full moon"), T("yeol", "geese", { set: "godori" }), P(), P()],
    [T("yeol", "sake cup", { cup: true }), T("tti", "cheongdan ribbon", { set: "cheong" }), P(), P()],
    [T("yeol", "deer"), T("tti", "cheongdan ribbon", { set: "cheong" }), P(), P()],
    [T("gwang", "phoenix"), T("pi", "double junk", { pi: 2 }), P(), P()],
    [T("gwang", "rain man", { rain: true }), T("yeol", "swallow"), T("tti", "rain ribbon"), T("pi", "double junk", { pi: 2 })],
  ];
  const CARDS = {};
  DECK.forEach((four, i) => four.forEach((c, j) => {
    const id = `${i + 1}-${j + 1}`;
    CARDS[id] = Object.assign(c, { id, m: i + 1 });
  }));
  const IDS = Object.keys(CARDS);
  const SETS = {
    godori: { name: "Godori", ko: "고도리", pts: 5, ids: ["2-1", "4-1", "8-2"] },
    hong: { name: "Hongdan", ko: "홍단", pts: 3, ids: ["1-2", "2-2", "3-2"] },
    cheong: { name: "Cheongdan", ko: "청단", pts: 3, ids: ["6-2", "9-2", "10-2"] },
    cho: { name: "Chodan", ko: "초단", pts: 3, ids: ["4-2", "5-2", "7-2"] },
  };
  const CALL_AT = 7;
  const month = (id) => CARDS[id].m;
  const other = (p) => 1 - p;

  /* ---------- scoring ---------- */
  function scoreWith(ids, cupAsPi) {
    const g = [], y = [], t = [], j = [];
    let pi = 0;
    for (const id of ids) {
      const c = CARDS[id];
      if (c.cup && cupAsPi) { j.push(id); pi += 2; }
      else if (c.type === "gwang") g.push(id);
      else if (c.type === "yeol") y.push(id);
      else if (c.type === "tti") t.push(id);
      else { j.push(id); pi += c.pi; }
    }
    const lines = [];
    const add = (key, name, pts, cards) => lines.push({ key, name, pts, cards });
    if (g.length === 5) add("gwang", "Five brights", 15, g);
    else if (g.length === 4) add("gwang", "Four brights", 4, g);
    else if (g.length === 3) {
      const rain = g.includes("12-1");
      add("gwang", rain ? "Three brights with rain" : "Three brights", rain ? 2 : 3, g);
    }
    for (const k in SETS) {
      const s = SETS[k];
      if (s.ids.every((id) => ids.includes(id))) add(k, s.name, s.pts, s.ids);
    }
    if (y.length >= 5) add("yeol", `${y.length} animals`, y.length - 4, y);
    if (t.length >= 5) add("tti", `${t.length} ribbons`, t.length - 4, t);
    if (pi >= 10) add("pi", `${pi} junk`, pi - 9, j);
    return {
      total: lines.reduce((a, l) => a + l.pts, 0), lines, pi, cupAsPi: !!cupAsPi && ids.includes("9-1"),
      gwang: g.length, yeol: y.length, tti: t.length,
    };
  }
  /* The September cup may count as an animal or as double junk: keep the better one. */
  function score(ids) {
    const a = scoreWith(ids, false);
    if (!ids.includes("9-1")) return a;
    const b = scoreWith(ids, true);
    return b.total > a.total ? b : a;
  }

  /* Points before and after every "go" bonus and doubling. */
  function settleUp(s, w) {
    const l = other(w), sc = score(s.cap[w]);
    const loserPi = scoreWith(s.cap[l], true).pi;
    const loserGwang = s.cap[l].filter((id) => CARDS[id].type === "gwang").length;
    const go = s.go[w], base = s.chongtong ? 10 : sc.total;
    const steps = [], mult = [];
    if (go) steps.push({ name: `${go} go`, add: go });
    if (go >= 3) mult.push({ name: `${go} go`, x: 2 ** (go - 2) });
    if (s.shake[w]) mult.push({ name: s.shake[w] > 1 ? `Shake or bomb, ${s.shake[w]} times` : "Shake or bomb", x: 2 ** s.shake[w] });
    if (!s.chongtong) {
      if (sc.pi >= 10 && loserPi <= 7) mult.push({ name: `Pi-bak: loser has only ${loserPi} junk`, x: 2 });
      if (sc.gwang >= 3 && loserGwang === 0) mult.push({ name: "Gwang-bak: loser has no brights", x: 2 });
      if (sc.yeol >= 7) mult.push({ name: "Seven or more animals", x: 2 });
      if (s.go[l]) mult.push({ name: "Go-bak: loser had called go", x: 2 });
    }
    if (s.carry > 1) mult.push({ name: "Last hand was a draw", x: s.carry });
    const x = mult.reduce((a, m) => a * m.x, 1);
    return { base, lines: sc.lines, steps, mult, x, total: (base + go) * x };
  }

  /* ---------- state ---------- */
  function shuffle(a, rnd) {
    rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function blank(o) {
    return Object.assign({
      deck: [], floor: [], hands: [[], []], cap: [[], []], turn: 0, go: [0, 0], goAt: [0, 0],
      shake: [0, 0], shaken: [], free: [0, 0], carry: 1, pend: null, phase: "play", over: null, chongtong: false,
    }, o);
  }
  function fourOf(ids) {
    const n = {};
    for (const id of ids) if ((n[month(id)] = (n[month(id)] || 0) + 1) === 4) return month(id);
    return 0;
  }
  function deal(first, carry, rnd) {
    for (;;) {
      const d = shuffle(IDS.slice(), rnd);
      const s = blank({ turn: first || 0, carry: carry || 1 });
      s.hands = [d.splice(0, 10), d.splice(0, 10)];
      s.floor = d.splice(0, 8);
      s.deck = d;
      if (fourOf(s.floor)) continue; // four of a month on the floor: deal again
      s.hands.forEach((h) => h.sort((a, b) => month(a) - month(b) || (a < b ? -1 : 1)));
      const a = fourOf(s.hands[0]), b = fourOf(s.hands[1]);
      if (a && b) continue;
      if (a || b) { s.chongtong = true; finish(s, a ? 0 : 1); }
      return s;
    }
  }
  const clone = (s) => Object.assign({}, s, {
    deck: s.deck.slice(), floor: s.floor.slice(), hands: s.hands.map((h) => h.slice()), cap: s.cap.map((h) => h.slice()),
    go: s.go.slice(), goAt: s.goAt.slice(), shake: s.shake.slice(), shaken: s.shaken.slice(), free: s.free.slice(),
    pend: s.pend ? Object.assign({}, s.pend, { played: s.pend.played.slice() }) : null,
  });
  const onFloor = (s, m) => s.floor.filter((id) => month(id) === m);

  /* Everything the player to move may do. */
  function moves(s) {
    const p = s.turn, h = s.hands[p], out = [];
    for (const id of h) {
      const m = month(id), same = h.filter((x) => month(x) === m).length, f = onFloor(s, m).length;
      out.push({ id, bomb: same === 3 && f === 1, shake: same === 3 && f === 0 && !s.shaken.includes(m), hits: f });
    }
    if (s.free[p] > 0) out.push({ id: null, flip: true, hits: 0 });
    return out;
  }

  /* A turn is play -> (pick) -> flip -> (pick) -> settle. */
  function play(s, id, opt) {
    opt = opt || {};
    const p = s.turn, h = s.hands[p];
    if (s.phase !== "play" || s.over) throw new Error("not time to play");
    if (id === null) {
      if (s.free[p] < 1) throw new Error("no free flip");
      s.free[p]--;
      s.pend = { m: 0, played: [], before: 0 };
      s.phase = "flip";
      return;
    }
    if (!h.includes(id)) throw new Error("card not in hand");
    const m = month(id), before = onFloor(s, m);
    let played = [id];
    if (opt.bomb) {
      played = h.filter((x) => month(x) === m);
      if (played.length !== 3 || before.length !== 1) throw new Error("not a bomb");
      s.shake[p]++;
      s.free[p] += 2;
    } else if (opt.shake) {
      if (h.filter((x) => month(x) === m).length !== 3 || s.shaken.includes(m)) throw new Error("not a shake");
      s.shake[p]++;
      s.shaken.push(m);
    }
    s.hands[p] = h.filter((x) => !played.includes(x));
    s.floor.push(...played);
    s.pend = { m, played, before: before.length, bomb: !!opt.bomb, options: null };
    if (before.length === 2) { s.pend.options = before; s.phase = "pick"; } else s.phase = "flip";
  }
  function pick(s, id) {
    if (s.phase !== "pick" && s.phase !== "pickFlip") throw new Error("nothing to pick");
    if (!s.pend.options.includes(id)) throw new Error("not an option");
    if (s.phase === "pick") { s.pend.take = id; s.phase = "flip"; } else { s.pend.takeFlip = id; s.phase = "settle"; }
    s.pend.options = null;
  }
  function flip(s) {
    if (s.phase !== "flip") throw new Error("not time to flip");
    const d = s.deck.pop(), m = month(d), same = onFloor(s, m);
    s.floor.push(d);
    s.pend.d = d;
    s.pend.dBefore = same.length;
    s.phase = "settle";
    if (m !== s.pend.m && same.length === 2) { s.pend.options = same; s.phase = "pickFlip"; }
    return d;
  }
  function settle(s) {
    if (s.phase !== "settle") throw new Error("not time to settle");
    const p = s.turn, q = s.pend, take = [], events = [];
    const all = (m) => s.floor.filter((id) => month(id) === m);
    let steal = 0;
    const last = s.hands[p].length + s.free[p] === 0; // the last card earns no stolen junk
    if (q.m) {
      if (month(q.d) === q.m) {
        if (q.before === 0) { take.push(...all(q.m)); events.push("jjok"); steal++; }
        else if (q.before === 1) events.push("ppeok");
        else { take.push(...all(q.m)); events.push("ttadak"); steal++; }
      } else if (q.bomb) { take.push(...all(q.m)); events.push("bomb"); steal++; }
      else if (q.before === 1) take.push(...all(q.m));
      else if (q.before === 2) take.push(q.played[0], q.take);
      else if (q.before === 3) { take.push(...all(q.m)); events.push("stack"); steal++; }
    }
    if (month(q.d) !== q.m) {
      if (q.dBefore === 1) take.push(...all(month(q.d)));
      else if (q.dBefore === 2) take.push(q.d, q.takeFlip);
      else if (q.dBefore === 3) { take.push(...all(month(q.d))); events.push("stack"); steal++; }
    }
    s.floor = s.floor.filter((id) => !take.includes(id));
    s.cap[p].push(...take);
    if (!s.floor.length && take.length) { events.push("sweep"); steal++; }
    const stolen = [];
    if (!last) {
      for (; steal > 0; steal--) {
        const junk = s.cap[other(p)].filter((id) => CARDS[id].type === "pi").sort((a, b) => CARDS[a].pi - CARDS[b].pi)[0];
        if (!junk) break;
        s.cap[other(p)] = s.cap[other(p)].filter((id) => id !== junk);
        s.cap[p].push(junk);
        stolen.push(junk);
      }
    }
    s.pend = null;
    const total = score(s.cap[p]).total;
    if (total >= CALL_AT && total > s.goAt[p]) {
      if (last) finish(s, p); else s.phase = "call";
    } else pass(s);
    return { player: p, take, events, stolen, total };
  }
  const left = (s, p) => s.hands[p].length + s.free[p];
  function pass(s) {
    s.phase = "play";
    s.turn = other(s.turn);
    if (left(s, s.turn) === 0) {
      if (left(s, other(s.turn)) === 0) { s.over = { winner: -1 }; s.phase = "over"; } else s.turn = other(s.turn);
    }
  }
  function finish(s, w) {
    s.phase = "over";
    s.over = { winner: w, bill: settleUp(s, w) };
  }
  function call(s, go) {
    if (s.phase !== "call") throw new Error("nothing to call");
    const p = s.turn;
    if (!go) return finish(s, p);
    s.go[p]++;
    s.goAt[p] = score(s.cap[p]).total;
    pass(s);
  }

  /* ---------- judgement: how much is a card worth right now ---------- */
  function worth(id, mine, theirs) {
    const c = CARDS[id];
    let v = c.type === "gwang" ? (c.rain ? 2.6 : 3.4) : c.type === "pi" ? c.pi * 1.1 : 1.5;
    if (c.cup) v = 2.4;
    if (c.type === "gwang") {
      const n = mine.filter((x) => CARDS[x].type === "gwang").length;
      const o = theirs.filter((x) => CARDS[x].type === "gwang").length;
      if (n >= 2) v += 3; else if (o >= 3) v -= 1.4;
    }
    if (c.set) {
      const ids = SETS[c.set].ids;
      if (!ids.some((x) => theirs.includes(x))) {
        const have = ids.filter((x) => mine.includes(x)).length;
        v += [0.8, 1.8, SETS[c.set].pts + 1.5][have];
      }
    }
    return v;
  }
  const value = (s, p, id) => worth(id, s.cap[p], s.cap[other(p)]) + 0.6 * worth(id, s.cap[other(p)], s.cap[p]);
  function rate(s, mv) {
    const p = s.turn;
    if (mv.flip) return 0.4;
    const m = month(mv.id), f = onFloor(s, m), v = (id) => value(s, p, id);
    if (mv.bomb) return 14;
    if (f.length === 3) return f.concat(mv.id).reduce((a, id) => a + v(id), 2);
    if (f.length) return v(mv.id) + Math.max(...f.map(v));
    // Nothing to take: throwing the card away offers it to the other player.
    const seen = s.floor.concat(s.cap[0], s.cap[1], s.hands[p]).filter((id) => month(id) === m).length;
    return -v(mv.id) * (seen >= 4 ? 0.15 : 1) - (mv.shake ? -3 : 0) + 0.3 * s.hands[p].filter((id) => month(id) === m).length;
  }
  function choose(s) {
    let best = null, top = -1e9;
    for (const mv of moves(s)) { const r = rate(s, mv); if (r > top) { top = r; best = mv; } }
    return best;
  }
  const choosePick = (s) => s.pend.options.slice().sort((a, b) => value(s, s.turn, b) - value(s, s.turn, a))[0];
  function wantsGo(s) {
    const p = s.turn, danger = score(s.cap[other(p)]).total, turns = left(s, p);
    return turns >= 3 && danger < 5 && s.go[other(p)] === 0;
  }
  /* One whole turn on autopilot, used by the simulator. */
  function auto(s) {
    if (s.phase === "call") return call(s, wantsGo(s));
    const mv = choose(s);
    play(s, mv.id, mv);
    finishTurn(s);
  }
  function finishTurn(s) {
    if (s.phase === "pick") pick(s, choosePick(s));
    if (s.phase === "flip") flip(s);
    if (s.phase === "pickFlip") pick(s, choosePick(s));
    if (s.phase === "settle") return settle(s);
  }

  /* ---------- simulator: reshuffle what player p cannot see, play it out ---------- */
  function reshuffle(s, p, rnd) {
    const c = clone(s), o = other(p), n = c.hands[o].length;
    const hidden = shuffle(c.hands[o].concat(c.deck), rnd);
    c.hands[o] = hidden.splice(0, n);
    c.deck = hidden;
    return c;
  }
  function playOut(s, p) {
    while (!s.over) auto(s);
    return s.over.winner < 0 ? 0 : s.over.winner === p ? s.over.bill.total : -s.over.bill.total;
  }
  function simulateCall(s, n, rnd) {
    const p = s.turn, r = { n, win: 0, lose: 0, draw: 0, avg: 0, stop: settleUp(s, p).total };
    for (let i = 0; i < n; i++) {
      const c = reshuffle(s, p, rnd);
      call(c, true);
      const v = playOut(c, p);
      if (v > 0) r.win++; else if (v < 0) r.lose++; else r.draw++;
      r.avg += v / n;
    }
    r.better = r.avg > r.stop ? "go" : "stop";
    return r;
  }
  const api = {
    CARDS, IDS, SETS, CALL_AT, month, other, score, scoreWith, settleUp, shuffle, blank, deal, clone, moves, play, pick, flip,
    settle, call, left, choose, choosePick, wantsGo, auto, finishTurn, value, rate, simulateCall, onFloor,
  };
  if (typeof module !== "undefined") module.exports = api; else root.GS = api;
})(typeof self !== "undefined" ? self : this);
