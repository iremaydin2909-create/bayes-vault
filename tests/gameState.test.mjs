import test from "node:test";
import assert from "node:assert/strict";
import { ask, commit, createGame, hypothesisBelief, requestHint } from "../src/gameState.js";
import { isDistribution } from "../src/mathEngine.js";
import { LEVELS, queriesFor } from "../src/levels.js";
import { runExperiment } from "../src/simulation.js";

test("Aynı vaka numarası aynı kasayı ve aynı sinyalleri üretir", () => {
  const play = () => {
    const g = createGame({ levelId: "aldatici", seed: 42 });
    return [g.truth.hi, g.truth.mi, ...[3, 8, 13, 20].map((key) => ask(g, { key }).evidence)];
  };
  assert.deepEqual(play(), play());
});

test("Enerji düşer, bitince sorgu reddedilir", () => {
  const g = createGame({ levelId: "temel", seed: 5 });
  for (let i = 0; i < 3; i++) ask(g, { key: 6, precise: true });
  assert.equal(g.energy, 1);
  assert.throws(() => ask(g, { key: 6, precise: true }));
  ask(g, { key: 6 });
  assert.equal(g.energy, 0);
  assert.throws(() => ask(g, { key: 6 }));
  assert.equal(requestHint(g), null);
});

test("Kalibrasyon yalnızca Aldatıcı kasada var", () => {
  assert.throws(() => ask(createGame({ levelId: "temel", seed: 1 }), { key: "cal" }));
  assert.ok(ask(createGame({ levelId: "aldatici", seed: 1 }), { key: "cal" }));
});

test("Adım dökümü kendi içinde tutarlı: önsel × olabilirlik ÷ P(e) = sonsal", () => {
  for (const level of LEVELS) {
    const g = createGame({ levelId: level.id, seed: 77 });
    for (const key of [5, 12, 20]) {
      const s = ask(g, { key });
      assert.ok(isDistribution(s.posteriorH));
      s.posteriorH.forEach((p, i) =>
        assert.ok(Math.abs((s.priorH[i] * s.likelihoodH[i]) / s.evidenceProbability - p) < 1e-9));
      assert.ok(s.likelihoodH.every((l) => l >= 0 && l <= 1 + 1e-9));
    }
  }
});

test("Danışman en iyi sorguyu verir ve krediyi yarıya indirir", () => {
  const g = createGame({ levelId: "gurultulu", seed: 9 });
  const hint = requestHint(g);
  const s = ask(g, hint.query);
  assert.ok(Math.abs(s.efficiency - 0.5) < 1e-12);
});

test("Puan: doğru ve tam güven 60, yanlış ve tam güven −60 getirir", () => {
  const right = createGame({ levelId: "temel", seed: 3 });
  assert.equal(commit(right, right.truth.hi, 1).points.confidence, 60);
  const wrong = createGame({ levelId: "temel", seed: 3 });
  assert.equal(commit(wrong, (wrong.truth.hi + 1) % 6, 1).points.confidence, -60);
  assert.throws(() => commit(wrong, 0, 1));
});

test("Bir oyun boyunca inanç hep geçerli bir dağılım", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = createGame({ levelId: LEVELS[seed % 3].id, seed });
    while (g.energy > 0) {
      const options = queriesFor(g.level).filter((q) => q.cost <= g.energy);
      ask(g, options[(seed * 7 + g.steps.length * 11) % options.length]);
      assert.ok(isDistribution(hypothesisBelief(g)));
    }
  }
});

test("EIG stratejisi rastgeleden iyi ve kendi güveniyle uyumlu", () => {
  for (const level of LEVELS) {
    const best = runExperiment(level, "ortak", 600, 7);
    const random = runExperiment(level, "rastgele", 600, 7);
    assert.ok(best.accuracy > random.accuracy + 0.03);
    assert.ok(Math.abs(best.accuracy - best.meanConfidence) < 4 * best.standardError);
  }
});
