import test from "node:test";
import assert from "node:assert/strict";
import * as e from "../src/mathEngine.js";
import { EXAMPLES, INVARIANTS } from "../src/examples.js";
import { HYPOTHESES, KEYS } from "../src/levels.js";

for (const example of EXAMPLES) {
  test(`Elle çözüm: ${example.title}`, () => {
    for (const c of example.run()) assert.ok(c.pass, `${c.label}: beklenen ${c.expected}, bulunan ${c.actual}`);
  });
}
for (const inv of INVARIANTS) test(`Değişmez: ${inv.label}`, () => assert.ok(inv.run()));

test("logSumExp çok küçük değerlerde sıfıra yuvarlanmaz", () => {
  assert.ok(Math.abs(e.logSumExp([-2000, -2000]) - (-2000 + Math.log(2))) < 1e-9);
  assert.equal(e.logSumExp([-Infinity, -Infinity]), -Infinity);
});

test("Entropi sınır değerleri", () => {
  assert.equal(e.entropy([1, 0, 0]), 0);
  assert.ok(Math.abs(e.entropy(new Array(8).fill(1 / 8)) - 3) < 1e-12);
});

test("Hassas okuma üç okumanın çoğunluğudur", () => {
  assert.ok(Math.abs(e.refineEpsilon(0.1) - 0.028) < 1e-12);
  assert.equal(e.refineEpsilon(0.5), 0.5);
  assert.ok(Math.abs(e.refineEpsilon(0.9) - 0.972) < 1e-12);
});

test("Geçersiz girdiler sessizce geçmez", () => {
  assert.throws(() => e.normalize([0, 0]), RangeError);
  assert.throws(() => e.normalize([1, -1]), RangeError);
  assert.throws(() => e.updateBelief([0.5, 0.5], [0, 0], 1), RangeError);
  assert.throws(() => e.confidenceScore(1.2, true), RangeError);
});

test("Güncelleme sırası sonucu değiştirmez", () => {
  const p = [0.2, 0.3, 0.5], a = [0.9, 0.1, 0.4], b = [0.2, 0.8, 0.6];
  const ab = e.updateBelief(e.updateBelief(p, a, 1).posterior, b, 0).posterior;
  const ba = e.updateBelief(e.updateBelief(p, b, 0).posterior, a, 1).posterior;
  ab.forEach((v, i) => assert.ok(Math.abs(v - ba[i]) < 1e-12));
});

test("Kural bilgisi ortak bilgiyi aşamaz", async () => {
  const { LEVELS, queriesFor } = await import("../src/levels.js");
  const m = e.createModel(LEVELS[2]);
  for (const q of queriesFor(LEVELS[2])) {
    const joint = e.expectedInformationGain(m, m.prior, q, "joint");
    assert.ok(e.expectedInformationGain(m, m.prior, q, "hypothesis") <= joint + 1e-12);
  }
});

test("Güven puanının beklenen değeri c = p'de en büyük", () => {
  for (const p of [0.1, 0.37, 0.7, 0.95]) {
    const f = (c) => p * e.confidenceScore(c, true) + (1 - p) * e.confidenceScore(c, false);
    for (let c = 0; c <= 1.0001; c += 0.01) assert.ok(f(Math.min(1, c)) <= f(p) + 1e-12);
  }
});

test("Güven puanı ile Brier puanı: S = o − (c − o)²", () => {
  for (let c = 0; c <= 1; c += 0.25)
    for (const o of [0, 1]) assert.ok(Math.abs(e.confidenceScore(c, o === 1) - (o - (c - o) ** 2)) < 1e-12);
});

test("Kurallar birbirinden ayırt edilebilir; hiçbiri diğerinin aynısı ya da tersi değil", () => {
  const rows = Object.values(HYPOTHESES).map((h) => KEYS.map(h.theta));
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      assert.notDeepEqual(rows[i], rows[j]);
      assert.notDeepEqual(rows[i], rows[j].map((v) => 1 - v));
    }
});
