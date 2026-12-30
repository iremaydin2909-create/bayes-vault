/** Oyun kuralları: enerji, sorgu, sinyal üretimi, danışman, kasa açma ve puan. DOM'a dokunmaz. */
import * as engine from "./mathEngine.js";
import { createRng, sampleIndex } from "./rng.js";
import { levelById, queriesFor } from "./levels.js";

export const SCORE_WEIGHTS = { confidence: 60, efficiency: 30, economy: 10 };
export const HINT_CREDIT = 0.5;

export function randomCaseNumber() {
  return 1 + Math.floor(Math.random() * 9999);
}

export function createGame({ levelId, seed, blind = false }) {
  const level = levelById(levelId);
  const model = engine.createModel(level);
  const rng = createRng(seed);
  const truth = model.states[sampleIndex(model.prior, rng)];
  return {
    level, model, seed, blind, rng, truth,
    belief: model.prior,
    energy: level.budget,
    steps: [],
    hinted: false,
    result: null,
  };
}

export const hypothesisBelief = (game) => engine.marginalHypotheses(game.model, game.belief);
export const modeBelief = (game) => engine.marginalModes(game.model, game.belief);
export const currentEntropy = (game) => engine.entropy(hypothesisBelief(game));

function affordable(game) {
  return queriesFor(game.level).filter((q) => q.cost <= game.energy);
}

/** Danışman: o anki en verimli sorguyu gösterir, karşılığında adımın verimlilik kredisi yarıya iner. */
export function requestHint(game) {
  if (game.result || game.energy < 1) return null;
  game.hinted = true;
  return engine.rankQueries(game.model, game.belief, affordable(game))[0];
}

export function ask(game, { key, precise = false }) {
  if (game.result) throw new Error("Kasa kapandı; yeni bir vaka başlat.");
  const options = affordable(game);
  const query = options.find((q) => q.key === key && q.precise === precise);
  if (!query) throw new Error("Bu sorgu için enerji yetmiyor ya da sorgu bu kasada yok.");

  // Önce adil karşılaştırma: seçilen sorgu, sonuç görülmeden optimalle kıyaslanır.
  const ranking = engine.rankQueries(game.model, game.belief, options);
  const best = ranking[0];
  const chosen = ranking.find((r) => r.query === query);
  const efficiency = engine.queryEfficiency(chosen.rate, best.rate) * (game.hinted ? HINT_CREDIT : 1);

  // Kasanın gerçek yanıtı ve olası çevirme ayrı çekilir; oyun sonunda yalanlar gösterilebilsin.
  const { hi, mi } = game.truth;
  const theta = key === "cal" ? 1 : game.model.hypotheses[hi].theta(key);
  const rawEpsilon = game.model.modes[mi].epsilon;
  const epsilon = precise ? engine.refineEpsilon(rawEpsilon) : rawEpsilon;
  const honest = game.rng() < theta ? 1 : 0;
  const flipped = game.rng() < epsilon;
  const evidence = flipped ? 1 - honest : honest;

  const likelihood = engine.likelihoods(game.model, query);
  const beliefBefore = game.belief;
  const { posterior, evidenceProbability } = engine.updateBelief(beliefBefore, likelihood, evidence);
  if (!engine.isDistribution(posterior)) throw new Error("Sonsal dağılımın toplamı 1 değil.");

  const priorH = engine.marginalHypotheses(game.model, beliefBefore);
  const posteriorH = engine.marginalHypotheses(game.model, posterior);
  const entropyBefore = engine.entropy(priorH);
  const entropyAfter = engine.entropy(posteriorH);

  const step = {
    number: game.steps.length + 1,
    query, evidence, flipped, efficiency,
    hinted: game.hinted,
    eig: chosen.eig, rate: chosen.rate, best,
    evidenceProbability,
    priorH, posteriorH,
    // P(e | h): karakter üzerinden toplanmış olabilirlik. önsel × bu değer ÷ P(e) = sonsal.
    likelihoodH: posteriorH.map((p, i) => (priorH[i] > 0 ? (p * evidenceProbability) / priorH[i] : 0)),
    modesAfter: engine.marginalModes(game.model, posterior),
    entropyBefore, entropyAfter,
    entropyDrop: entropyBefore - entropyAfter,
  };
  game.belief = posterior;
  game.energy -= query.cost;
  game.hinted = false;
  game.steps.push(step);
  return step;
}

export function commit(game, hypothesisIndex, confidence) {
  if (game.result) throw new Error("Bu vaka zaten sonuçlandı.");
  const correct = hypothesisIndex === game.truth.hi;
  const efficiency = game.steps.length
    ? game.steps.reduce((sum, s) => sum + s.efficiency, 0) / game.steps.length
    : 0;
  const points = {
    confidence: SCORE_WEIGHTS.confidence * engine.confidenceScore(confidence, correct),
    efficiency: SCORE_WEIGHTS.efficiency * efficiency,
    economy: correct ? (SCORE_WEIGHTS.economy * game.energy) / game.level.budget : 0,
  };
  game.result = {
    correct, confidence, hypothesisIndex, efficiency, points,
    total: Math.round(points.confidence + points.efficiency + points.economy),
    lies: game.steps.filter((s) => s.flipped).length,
    posteriorOfChoice: hypothesisBelief(game)[hypothesisIndex],
  };
  return game.result;
}
