/** Monte Carlo: aynı kasaları farklı stratejilere oynatır ve sonuçları toplar. */
import * as engine from "./mathEngine.js";
import { createRng, sampleIndex } from "./rng.js";
import { queriesFor } from "./levels.js";

/**
 * Tek oyun. trueEpsilonShift, gerçek ε'yi ajanın varsaydığı ε'den saptırır (duyarlılık analizi).
 * stopAt: en güçlü kural bu olasılığa ulaşınca sorgu bırakılır.
 */
export function playAgent(level, strategy, rng, { stopAt = 0.95, trueEpsilonShift = 0 } = {}) {
  const model = engine.createModel(level);
  const queries = queriesFor(level);
  const truth = model.states[sampleIndex(model.prior, rng)];
  let belief = model.prior;
  let energy = level.budget;
  let steps = 0;
  while (energy > 0) {
    const marginal = engine.marginalHypotheses(model, belief);
    if (Math.max(...marginal) >= stopAt) break;
    const affordable = queries.filter((q) => q.cost <= energy);
    const query =
      strategy === "rastgele"
        ? affordable[Math.floor(rng() * affordable.length)]
        : engine.rankQueries(model, belief, affordable, strategy === "kural" ? "hypothesis" : "joint")[0].query;
    const l = engine.likelihoods(model, query);
    const base = model.modes[truth.mi].epsilon;
    const shifted = Math.min(1, Math.max(0, base + (base < 0.5 ? 1 : -1) * trueEpsilonShift));
    const eps = query.precise ? engine.refineEpsilon(shifted) : shifted;
    const theta = query.key === "cal" ? 1 : model.hypotheses[truth.hi].theta(query.key);
    const evidence = rng() < engine.acceptProbability(theta, eps) ? 1 : 0;
    belief = engine.updateBelief(belief, l, evidence).posterior;
    energy -= query.cost;
    steps++;
  }
  const marginal = engine.marginalHypotheses(model, belief);
  const confidence = Math.max(...marginal);
  return { correct: marginal.indexOf(confidence) === truth.hi, confidence, steps, spent: level.budget - energy };
}

export function runExperiment(level, strategy, games, seed = 1214, options = {}) {
  const rng = createRng(seed);
  let correct = 0, confidence = 0, spent = 0;
  for (let i = 0; i < games; i++) {
    const r = playAgent(level, strategy, rng, options);
    correct += r.correct ? 1 : 0;
    confidence += r.confidence;
    spent += r.spent;
  }
  const accuracy = correct / games;
  return {
    accuracy,
    standardError: Math.sqrt((accuracy * (1 - accuracy)) / games),
    meanConfidence: confidence / games,
    meanSpent: spent / games,
    games,
  };
}
