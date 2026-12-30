/**
 * Tohumlu (seed) sözde rastgele sayı üreteci: mulberry32.
 * Aynı vaka numarası her cihazda aynı kasayı ve aynı sinyal gürültüsünü üretir;
 * canlı gösterimin ve testlerin tekrarlanabilir olması buna bağlıdır.
 * Kriptografik amaçla kullanılmaz.
 */
export function createRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ağırlıkları verilen ayrık dağılımdan bir indis çeker. */
export function sampleIndex(probabilities, rng) {
  const u = rng();
  let cumulative = 0;
  for (let i = 0; i < probabilities.length; i++) {
    cumulative += probabilities[i];
    if (u < cumulative) return i;
  }
  return probabilities.length - 1; // yuvarlama artığı için
}
