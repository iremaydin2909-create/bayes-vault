/** Oyunun hipotez uzayı ve kasa tanımları. Yeni kural ya da kasa eklemek için yalnızca bu dosya değişir. */

export const KEYS = Array.from({ length: 24 }, (_, i) => i + 1);
const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23]);
const rule = (test) => (x) => (test(x) ? 1 : 0);

export const HYPOTHESES = {
  A: { id: "A", name: "Çift sayılar", detail: "2, 4, 6 … 24", theta: rule((x) => x % 2 === 0) },
  B: { id: "B", name: "3'ün katları", detail: "3, 6, 9 … 24", theta: rule((x) => x % 3 === 0) },
  C: { id: "C", name: "Asal sayılar", detail: "2, 3, 5 … 23", theta: rule((x) => PRIMES.has(x)) },
  D: { id: "D", name: "13 ve üzeri", detail: "Eşik kuralı", theta: rule((x) => x >= 13) },
  E: { id: "E", name: "24'ün bölenleri", detail: "1, 2, 3, 4, 6, 8, 12, 24", theta: rule((x) => 24 % x === 0) },
  F: { id: "F", name: "8 ile 17 arası", detail: "Uçlar dahil", theta: rule((x) => x >= 8 && x <= 17) },
  G: { id: "G", name: "4'e bölünce 1 kalanlar", detail: "1, 5, 9 … 21", theta: rule((x) => x % 4 === 1) },
  R: { id: "R", name: "Rampa", detail: "x tuşu x/25 olasılıkla kabul edilir", theta: (x) => x / 25 },
};

const pick = (ids, priors) => ids.map((id, i) => ({ ...HYPOTHESES[id], prior: priors ? priors[i] : 1 }));

export const LEVELS = [
  {
    id: "temel",
    name: "Temel",
    budget: 7,
    summary: "Altı kural eşit olasılıklı. Her sinyal %10 olasılıkla yanlış.",
    hypotheses: pick(["A", "B", "C", "D", "E", "F"]),
    modes: [{ id: "sabit", name: "Sabit gürültü", prior: 1, epsilon: 0.1 }],
    calibration: false,
  },
  {
    id: "gurultulu",
    name: "Gürültülü",
    budget: 24,
    summary: "Sekiz kural, eşit olmayan önsel. Her sinyal %28 olasılıkla yanlış.",
    hypotheses: pick(["A", "B", "C", "D", "E", "F", "G", "R"], [4, 3, 3, 3, 2, 2, 2, 1]),
    modes: [{ id: "sabit", name: "Sabit gürültü", prior: 1, epsilon: 0.28 }],
    calibration: false,
  },
  {
    id: "aldatici",
    name: "Aldatıcı",
    budget: 14,
    summary: "Sekiz kural ve gizli bir karakter: kasa dürüst, parazitli ya da ters olabilir.",
    hypotheses: pick(["A", "B", "C", "D", "E", "F", "G", "R"]),
    modes: [
      { id: "durust", name: "Dürüst", prior: 2, epsilon: 0.1 },
      { id: "parazitli", name: "Parazitli", prior: 1, epsilon: 0.3 },
      { id: "ters", name: "Ters", prior: 1, epsilon: 0.9 },
    ],
    calibration: true,
  },
];

export const levelById = (id) => LEVELS.find((l) => l.id === id) ?? LEVELS[0];

export const COST = { normal: 1, precise: 2 };

/** Bir kasada sorulabilecek bütün sorgular. */
export function queriesFor(level) {
  const keys = level.calibration ? [...KEYS, "cal"] : KEYS;
  return keys.flatMap((key) => [
    { key, precise: false, cost: COST.normal },
    { key, precise: true, cost: COST.precise },
  ]);
}
