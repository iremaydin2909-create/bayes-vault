/**
 * mathEngine: Bayes's Vault'un matematik çekirdeği.
 *
 * Arayüzü, oyunu ve tarayıcıyı bilmez; yalnızca saf fonksiyonlardan oluşur.
 *
 * Notasyon
 *   h ∈ H        kasanın gizli kuralı
 *   m ∈ M        kasanın karakteri (dürüst / parazitli / ters)
 *   z = (h, m)   ortak gizli durum
 *   x            denenen tuş (1..24) ya da kalibrasyon sorgusu
 *   e ∈ {1, 0}   sinyal: 1 = KABUL, 0 = RET
 *   θ_h(x)       kural h iken x tuşunun gerçekten kabul edilme olasılığı
 *   ε_m          sinyalin ters çevrilme olasılığı
 *
 * Entropi birimi her yerde bittir (log tabanı 2).
 */

export const TOLERANCE = 1e-9;

/** Kararlı log(Σ exp(a_i)). En büyük terim dışarı alınır, böylece taşma ve sıfıra yuvarlanma olmaz. */
export function logSumExp(logValues) {
  let max = -Infinity;
  for (const v of logValues) if (v > max) max = v;
  if (max === -Infinity) return -Infinity;
  let sum = 0;
  for (const v of logValues) sum += Math.exp(v - max);
  return max + Math.log(sum);
}

/** Negatif olmayan ağırlıkları toplamı 1 olan bir dağılıma çevirir. */
export function normalize(weights) {
  let total = 0;
  for (const w of weights) {
    if (!Number.isFinite(w) || w < 0) throw new RangeError("Ağırlıklar sonlu ve negatif olmayan sayılar olmalı.");
    total += w;
  }
  if (total <= 0) throw new RangeError("En az bir ağırlık sıfırdan büyük olmalı.");
  return weights.map((w) => w / total);
}

/** Normalize edilmemiş log-ağırlıkları olasılığa çevirir. */
export function normalizeLog(logWeights) {
  const logTotal = logSumExp(logWeights);
  if (logTotal === -Infinity) {
    throw new RangeError("Gözlem bütün hipotezler altında imkânsız; model bu veriyi açıklayamıyor.");
  }
  return logWeights.map((w) => Math.exp(w - logTotal));
}

export function isDistribution(p, tolerance = TOLERANCE) {
  let sum = 0;
  for (const v of p) {
    if (!Number.isFinite(v) || v < -tolerance || v > 1 + tolerance) return false;
    sum += v;
  }
  return Math.abs(sum - 1) <= tolerance;
}

/** Shannon entropisi: H(P) = −Σ p_i log2 p_i, 0·log 0 = 0 kabulüyle. */
export function entropy(p) {
  let h = 0;
  for (const v of p) if (v > 0) h -= v * Math.log2(v);
  return Math.max(0, h);
}

/** İki sonuçlu değişkenin entropisi. */
export function binaryEntropy(p) {
  return entropy([p, 1 - p]);
}

/**
 * Hassas okuma: aynı yanıt üç bağımsız gürültülü kanaldan okunur ve çoğunluk alınır.
 * Çoğunluğun yanlış olması için üç okumanın en az ikisi çevrilmiş olmalıdır:
 *   ε' = 3ε²(1 − ε) + ε³ = 3ε² − 2ε³
 * ε = 0,5 sabit noktadır; ε > 0,5 olan ters kasa ise daha tutarlı biçimde ters konuşur.
 */
export function refineEpsilon(epsilon) {
  return epsilon * epsilon * (3 - 2 * epsilon);
}

/** Gürültülü kanal: P(e=1 | h, m, x) = θ(1 − ε) + (1 − θ)ε */
export function acceptProbability(theta, epsilon) {
  return theta * (1 - epsilon) + (1 - theta) * epsilon;
}

/**
 * Bir model kurar.
 * hypotheses: [{ id, prior, theta(x) }]   modes: [{ id, prior, epsilon }]
 */
export function createModel({ hypotheses, modes }) {
  const hPrior = normalize(hypotheses.map((h) => h.prior));
  const mPrior = normalize(modes.map((m) => m.prior));
  for (const m of modes) {
    if (!(m.epsilon >= 0 && m.epsilon <= 1)) throw new RangeError("ε, 0 ile 1 arasında olmalı.");
  }
  const states = [];
  hypotheses.forEach((h, hi) => modes.forEach((m, mi) => states.push({ hi, mi, prior: hPrior[hi] * mPrior[mi] })));
  return { hypotheses, modes, states, prior: states.map((s) => s.prior) };
}

/** Her ortak durum z için P(e=1 | z, sorgu). Sorgu: { key, precise } ; key === "cal" kalibrasyondur. */
export function likelihoods(model, query) {
  return model.states.map(({ hi, mi }) => {
    const raw = model.modes[mi].epsilon;
    const epsilon = query.precise ? refineEpsilon(raw) : raw;
    const theta = query.key === "cal" ? 1 : model.hypotheses[hi].theta(query.key);
    if (!(theta >= 0 && theta <= 1)) throw new RangeError("θ, 0 ile 1 arasında olmalı.");
    return acceptProbability(theta, epsilon);
  });
}

/** Öngörü olasılığı: P(e=1 | x) = Σ_z P(e=1 | z, x) P(z) */
export function predictive(belief, acceptLikelihoods) {
  let p = 0;
  for (let i = 0; i < belief.length; i++) p += belief[i] * acceptLikelihoods[i];
  return Math.min(1, Math.max(0, p));
}

/**
 * Bayes güncellemesi, log-uzayında:
 *   log P(z | e) = log P(e | z) + log P(z) − log P(e)
 */
export function updateBelief(belief, acceptLikelihoods, evidence) {
  const logWeights = belief.map((p, i) => {
    const l = evidence === 1 ? acceptLikelihoods[i] : 1 - acceptLikelihoods[i];
    return Math.log(p) + Math.log(l);
  });
  return { posterior: normalizeLog(logWeights), evidenceProbability: Math.exp(logSumExp(logWeights)) };
}

export function marginalHypotheses(model, belief) {
  const out = new Array(model.hypotheses.length).fill(0);
  model.states.forEach((s, i) => (out[s.hi] += belief[i]));
  return out;
}

export function marginalModes(model, belief) {
  const out = new Array(model.modes.length).fill(0);
  model.states.forEach((s, i) => (out[s.mi] += belief[i]));
  return out;
}

/**
 * Beklenen bilgi kazancı (EIG), karşılıklı bilgiye eşittir:
 *   I(T; E | x) = H(E | x) − Σ_t P(t) · H(E | t, x)
 * target "joint"       → T = (kural, karakter)
 * target "hypothesis"  → T = kural (karakter üzerinden toplanmış)
 */
export function expectedInformationGain(model, belief, query, target = "joint") {
  const l = likelihoods(model, query);
  const outcomeEntropy = binaryEntropy(predictive(belief, l));
  let conditional = 0;
  if (target === "joint") {
    for (let i = 0; i < belief.length; i++) conditional += belief[i] * binaryEntropy(l[i]);
  } else {
    const mass = new Array(model.hypotheses.length).fill(0);
    const accept = new Array(model.hypotheses.length).fill(0);
    model.states.forEach((s, i) => {
      mass[s.hi] += belief[i];
      accept[s.hi] += belief[i] * l[i];
    });
    for (let h = 0; h < mass.length; h++) {
      if (mass[h] > 0) conditional += mass[h] * binaryEntropy(Math.min(1, accept[h] / mass[h]));
    }
  }
  return Math.max(0, outcomeEntropy - conditional);
}

/** Sorguları enerji başına beklenen bite göre büyükten küçüğe sıralar. */
export function rankQueries(model, belief, queries, target = "joint") {
  return queries
    .map((query) => {
      const eig = expectedInformationGain(model, belief, query, target);
      return { query, eig, rate: eig / query.cost };
    })
    .sort((a, b) => b.rate - a.rate);
}

/** Verimlilik: η = (EIG/maliyet) / max(EIG/maliyet). Öğrenecek bir şey kalmadıysa 1 sayılır. */
export function queryEfficiency(chosenRate, bestRate) {
  if (bestRate < TOLERANCE) return 1;
  return Math.min(1, Math.max(0, chosenRate / bestRate));
}

/**
 * Güven puanı: S(c, o) = 2·c·o − c²,  o = 1 doğru, 0 yanlış.
 * E[S] = 2cp − c², türevi 2p − 2c olduğundan en yüksek değere c = p'de ulaşır.
 * Yani gerçek inancını söylemek en iyi stratejidir.
 */
export function confidenceScore(confidence, correct) {
  if (!(confidence >= 0 && confidence <= 1)) throw new RangeError("Güven 0 ile 1 arasında olmalı.");
  return 2 * confidence * (correct ? 1 : 0) - confidence * confidence;
}
