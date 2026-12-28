// Run with: node --test go-stop/engine.test.js
const test = require("node:test");
const assert = require("node:assert");
const E = require("./engine.js");

const total = (...ids) => E.score(ids).total;
/* deckTop is the card that will be flipped. Hands get a spare so it is never the last card. */
function turn({ floor, hand, deckTop, cap = [[], []], opt, id, take, takeFlip }) {
  const s = E.blank({ floor, hands: [hand, ["12-2"]], deck: ["12-3", deckTop], cap });
  E.play(s, id || hand[0], opt);
  if (s.phase === "pick") E.pick(s, take);
  E.flip(s);
  if (s.phase === "pickFlip") E.pick(s, takeFlip);
  return { s, r: E.settle(s) };
}

test("deck composition", () => {
  const n = (t) => E.IDS.filter((id) => E.CARDS[id].type === t).length;
  assert.deepEqual([E.IDS.length, n("gwang"), n("yeol"), n("tti"), n("pi")], [48, 5, 9, 10, 24]);
});
test("brights", () => {
  assert.equal(total("1-1", "3-1", "8-1"), 3);
  assert.equal(total("1-1", "3-1", "12-1"), 2);
  assert.equal(total("1-1", "3-1", "8-1", "12-1"), 4);
  assert.equal(total("1-1", "3-1", "8-1", "11-1", "12-1"), 15);
});
test("sets, animals, ribbons", () => {
  assert.equal(total("2-1", "4-1", "8-2"), 5);
  assert.equal(total("1-2", "2-2", "3-2"), 3);
  assert.equal(total("2-1", "4-1", "8-2", "5-1", "6-1"), 6);
  assert.equal(total("1-2", "2-2", "3-2", "4-2", "12-3"), 4);
});
test("junk counts doubles, and the cup takes its better side", () => {
  const nine = ["1-3", "1-4", "2-3", "2-4", "3-3", "3-4", "4-3", "4-4", "5-3"];
  assert.equal(total(...nine), 0);
  assert.equal(total(...nine, "11-2"), 2);
  assert.equal(total(...nine, "9-1"), 2);
  assert.equal(total("9-1", "2-1", "5-1", "6-1", "7-1"), 1);
});
test("plain match takes the pair", () => {
  const { s, r } = turn({ floor: ["1-1", "5-3"], hand: ["1-3", "7-3"], deckTop: "9-3" });
  assert.deepEqual(r.take.sort(), ["1-1", "1-3"]);
  assert.deepEqual(s.floor, ["5-3", "9-3"]);
});
test("choose between two on the floor", () => {
  const { s } = turn({ floor: ["1-1", "1-4"], hand: ["1-3", "7-3"], deckTop: "9-3", take: "1-1" });
  assert.ok(s.cap[0].includes("1-1") && s.floor.includes("1-4"));
});
test("jjok, ttadak, stack and sweep each steal junk; ppeok takes nothing", () => {
  const cap = () => [[], ["6-3", "6-4", "11-2"]];
  let t = turn({ floor: ["5-3"], hand: ["1-3", "7-3"], deckTop: "1-1", cap: cap() });
  assert.deepEqual([t.r.events, t.r.stolen.length], [["jjok"], 1]);
  t = turn({ floor: ["5-3", "1-1"], hand: ["1-3", "7-3"], deckTop: "1-2", cap: cap() });
  assert.deepEqual([t.r.events, t.r.take.length, t.s.floor.length], [["ppeok"], 0, 4]);
  t = turn({ floor: ["5-3", "1-1", "1-4"], hand: ["1-3", "7-3"], deckTop: "1-2", take: "1-1", cap: cap() });
  assert.deepEqual([t.r.events, t.r.take.length, t.r.stolen.length], [["ttadak"], 4, 1]);
  t = turn({ floor: ["5-3", "1-1", "1-4", "1-2"], hand: ["1-3", "7-3"], deckTop: "9-3", cap: cap() });
  assert.deepEqual([t.r.events, t.r.take.length, t.r.stolen.length], [["stack"], 4, 1]);
  t = turn({ floor: ["5-3", "1-1"], hand: ["1-3", "7-3"], deckTop: "5-1", cap: cap() });
  assert.deepEqual([t.r.events, t.s.floor.length, t.r.stolen.length], [["sweep"], 0, 1]);
});
test("stealing prefers single junk", () => {
  const { r } = turn({ floor: ["5-3"], hand: ["1-3", "7-3"], deckTop: "1-1", cap: [[], ["11-2", "6-3"]] });
  assert.deepEqual(r.stolen, ["6-3"]);
});
test("bomb takes four, doubles, and grants two free flips", () => {
  const { s, r } = turn({ floor: ["5-3", "1-1"], hand: ["1-2", "1-3", "1-4", "7-3"], deckTop: "9-3", opt: { bomb: true }, cap: [[], ["6-3"]] });
  assert.deepEqual([r.take.length, r.stolen.length, s.shake[0], s.free[0], s.hands[0].length], [4, 1, 1, 2, 1]);
});
test("go bonus, doubling and penalties", () => {
  const cap = [["2-1", "4-1", "8-2", "1-2", "2-2", "3-2"], ["1-1"]]; // 5 + 3
  const bill = (o) => E.settleUp(E.blank(Object.assign({ cap }, o)), 0).total;
  assert.equal(bill({}), 8);
  assert.equal(bill({ go: [1, 0] }), 9);
  assert.equal(bill({ go: [2, 0] }), 10);
  assert.equal(bill({ go: [3, 0] }), 22);
  assert.equal(bill({ go: [4, 0] }), 48);
  assert.equal(bill({ go: [0, 1] }), 16);
  assert.equal(bill({ shake: [1, 0], carry: 2 }), 32);
  const g = [["1-1", "3-1", "8-1"], ["5-3"]];
  assert.equal(E.settleUp(E.blank({ cap: g }), 0).total, 6);
});
test("a second call needs a higher score than the last go", () => {
  const s = E.blank({ floor: ["5-3"], hands: [["7-3", "7-4"], ["12-2"]], deck: ["12-3", "9-3"], cap: [["2-1", "4-1", "8-2", "1-2", "2-2", "3-2"], []], go: [1, 0], goAt: [8, 0] });
  E.play(s, "7-3"); E.flip(s); E.settle(s);
  assert.equal(s.phase, "play");
  assert.equal(s.turn, 1);
});
test("3000 random hands keep all 48 cards and always end", () => {
  let wins = 0, draws = 0;
  for (let i = 0; i < 3000; i++) {
    const s = E.deal(i % 2);
    let guard = 0;
    while (!s.over) {
      E.auto(s);
      assert.ok(++guard < 60);
      const all = s.deck.concat(s.floor, ...s.hands, ...s.cap);
      assert.equal(new Set(all).size, 48);
      assert.equal(all.length, 48);
    }
    if (s.over.winner < 0) draws++; else wins++;
  }
  assert.ok(wins > draws, `${wins} wins, ${draws} draws`);
});

/* ---------- three players ---------- */
const deal3 = (o) => E.blank(o, 3);
test("three players: 7 each, 6 on the floor, 21 in the deck", () => {
  let s; do s = E.deal(0, 1, 3); while (s.over);
  assert.deepEqual([s.hands.map((h) => h.length), s.floor.length, s.deck.length], [[7, 7, 7], 6, 21]);
});
test("three players: call at 3, and play passes round the table", () => {
  const s = deal3({ floor: ["3-3", "5-3"], hands: [["3-2", "7-3"], ["12-2"], ["12-4"]], deck: ["12-3", "9-3"], cap: [["1-2", "2-2"], [], []] });
  E.play(s, "3-2"); E.flip(s); E.settle(s);
  assert.equal(s.phase, "call");
  E.call(s, true);
  assert.deepEqual([s.turn, s.go, s.lastGo, s.phase], [1, [1, 0, 0], 0, "play"]);
});
test("three players: a steal takes one junk from each opponent", () => {
  const s = deal3({ floor: ["5-3"], hands: [["1-3", "7-3"], ["12-2"], ["12-4"]], deck: ["12-3", "1-1"], cap: [[], ["6-3", "11-2"], ["6-4"]] });
  E.play(s, "1-3"); E.flip(s);
  assert.deepEqual(E.settle(s).stolen, ["6-3", "6-4"]);
  assert.deepEqual(s.cap.slice(1), [["11-2"], []]);
});
test("three players: each loser pays by their own penalties", () => {
  const ten = ["1-3", "1-4", "2-3", "2-4", "3-3", "3-4", "4-3", "4-4", "5-3", "5-4", "6-3", "6-4"]; // 3 points
  const five = ["7-3", "7-4", "8-3", "8-4", "9-3"], six = five.concat("9-4");
  const pays = (a, b, o) => E.settleUp(deal3(Object.assign({ cap: [ten, a, b] }, o)), 0).pays.map((q) => [q.p, q.total, q.by]);
  assert.deepEqual(pays(five, six), [[1, 6, 1], [2, 3, 2]]);
  assert.deepEqual(pays(five, six, { go: [1, 0, 0] }), [[1, 8, 1], [2, 4, 2]]);
  // A beaten go-caller pays both shares, penalties included, but is not doubled.
  assert.deepEqual(pays(five, six, { go: [0, 0, 1], lastGo: 2 }), [[1, 6, 2], [2, 3, 2]]);
  assert.deepEqual(pays(five, six, { go: [0, 1, 1], lastGo: 1 }), [[1, 6, 1], [2, 3, 1]]);
});
test("three players: 3000 random hands keep all 48 cards, always end, and totals balance", () => {
  let wins = 0, draws = 0;
  for (let i = 0; i < 3000; i++) {
    const s = E.deal(i % 3, 1, 3);
    let guard = 0;
    while (!s.over) {
      E.auto(s);
      assert.ok(++guard < 80);
      const all = s.deck.concat(s.floor, ...s.hands, ...s.cap);
      assert.equal(new Set(all).size, 48);
      assert.equal(all.length, 48);
    }
    const n = E.nets(s);
    assert.equal(n[0] + n[1] + n[2], 0);
    if (s.over.winner < 0) draws++; else { wins++; assert.equal(n[s.over.winner], s.over.bill.total); assert.ok(s.over.bill.total > 0); }
  }
  assert.ok(wins > draws * 3, `${wins} wins, ${draws} draws`);
});
