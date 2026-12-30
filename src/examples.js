/**
 * Elle doğrulanabilir örnekler. Her satırdaki "expected" değeri kâğıt üzerinde bulunmuştur;
 * "actual" motorun ürettiği değerdir. Hem `npm test` hem de Doğrulama sayfası bu listeyi çalıştırır.
 */
import * as e from "./mathEngine.js";
import { LEVELS, queriesFor } from "./levels.js";

const [temel, , aldatici] = LEVELS;
const check = (label, actual, expected, tolerance = 5e-4) => ({
  label, actual, expected, pass: Math.abs(actual - expected) <= tolerance,
});

export const EXAMPLES = [
  {
    title: "Yarı yarıya bölen soru",
    setup: "Temel kasa: altı kural, önsel 1/6, ε = 0,1. Tuş 6 denenir ve kasa Kabul der.",
    working: [
      "6 tuşunu A, B ve E kabul eder; C, D ve F reddeder.",
      "P(Kabul) = 3·(1/6)·0,9 + 3·(1/6)·0,1 = 0,5",
      "P(A | Kabul) = (1/6 · 0,9) / 0,5 = 0,3   ve   P(C | Kabul) = (1/6 · 0,1) / 0,5 = 0,0333",
      "EIG = H₂(0,5) − H₂(0,1) = 1 − 0,4690 = 0,5310 bit",
    ],
    run() {
      const m = e.createModel(temel);
      const l = e.likelihoods(m, { key: 6, precise: false });
      const { posterior, evidenceProbability } = e.updateBelief(m.prior, l, 1);
      return [
        check("P(Kabul)", evidenceProbability, 0.5),
        check("P(A | Kabul)", posterior[0], 0.3),
        check("P(C | Kabul)", posterior[2], 1 / 30),
        check("EIG (bit)", e.expectedInformationGain(m, m.prior, { key: 6, precise: false }), 0.531),
      ];
    },
  },
  {
    title: "Çelişen iki sinyal birbirini siler",
    setup: "Aynı kasa. Tuş 6 önce Kabul, ikinci denemede Ret verir.",
    working: [
      "İlk sinyalden sonra A, B, E = 0,3; C, D, F = 0,0333.",
      "İkinci sinyalde ağırlıklar: 0,3 · 0,1 = 0,03   ve   0,0333 · 0,9 = 0,03",
      "Bütün ağırlıklar eşit, P(Ret) = 6 · 0,03 = 0,18; her kural yeniden 1/6 olur.",
      "Entropi log₂ 6 = 2,5850 bite geri döner.",
    ],
    run() {
      const m = e.createModel(temel);
      const l = e.likelihoods(m, { key: 6, precise: false });
      const first = e.updateBelief(m.prior, l, 1).posterior;
      const second = e.updateBelief(first, l, 0);
      return [
        check("P(Ret | ilk sinyal)", second.evidenceProbability, 0.18),
        check("P(A | iki sinyal)", second.posterior[0], 1 / 6),
        check("P(C | iki sinyal)", second.posterior[2], 1 / 6),
        check("Entropi (bit)", e.entropy(second.posterior), 2.585),
      ];
    },
  },
  {
    title: "Kasanın karakterini sınamak",
    setup: "Aldatıcı kasa: dürüst (0,5; ε = 0,1), parazitli (0,25; ε = 0,3), ters (0,25; ε = 0,9). Kalibrasyon sorusunun doğru yanıtı Kabul'dür ve kasa Kabul der.",
    working: [
      "P(Kabul) = 0,5 · 0,9 + 0,25 · 0,7 + 0,25 · 0,1 = 0,65",
      "P(dürüst | Kabul) = 0,45 / 0,65 = 0,6923",
      "P(parazitli | Kabul) = 0,175 / 0,65 = 0,2692",
      "P(ters | Kabul) = 0,025 / 0,65 = 0,0385",
    ],
    run() {
      const m = e.createModel(aldatici);
      const l = e.likelihoods(m, { key: "cal", precise: false });
      const { posterior, evidenceProbability } = e.updateBelief(m.prior, l, 1);
      const modes = e.marginalModes(m, posterior);
      return [
        check("P(Kabul)", evidenceProbability, 0.65),
        check("P(dürüst | Kabul)", modes[0], 0.6923),
        check("P(parazitli | Kabul)", modes[1], 0.2692),
        check("P(ters | Kabul)", modes[2], 0.0385),
      ];
    },
  },
  {
    title: "Güveni olduğundan yüksek söylemenin bedeli",
    setup: "Gerçek inanç p = 0,7. Güven 0,7 ya da 0,95 bildirmek karşılaştırılır.",
    working: [
      "E[S] = 2cp − c²",
      "c = 0,70 için 2 · 0,7 · 0,7 − 0,49 = 0,49",
      "c = 0,95 için 2 · 0,95 · 0,7 − 0,9025 = 0,4275",
    ],
    run() {
      const expected = (c) => 0.7 * e.confidenceScore(c, true) + 0.3 * e.confidenceScore(c, false);
      return [
        check("E[S], c = 0,70", expected(0.7), 0.49),
        check("E[S], c = 0,95", expected(0.95), 0.4275),
      ];
    },
  },
];

/** Değişmez özellikler: bütün kasalarda, bütün sorgularda sağlanmalı. */
export const INVARIANTS = [
  {
    label: "Her güncellemeden sonra olasılıklar toplamı 1",
    run() {
      return LEVELS.every((level) => {
        const m = e.createModel(level);
        return queriesFor(level).every((q) =>
          [0, 1].every((s) => e.isDistribution(e.updateBelief(m.prior, e.likelihoods(m, q), s).posterior)));
      });
    },
  },
  {
    label: "EIG, iki sonucun ortalama entropi düşüşüne eşit",
    run() {
      return LEVELS.every((level) => {
        const m = e.createModel(level);
        return queriesFor(level).every((q) => {
          const l = e.likelihoods(m, q);
          let after = 0;
          for (const s of [0, 1]) {
            const u = e.updateBelief(m.prior, l, s);
            after += u.evidenceProbability * e.entropy(u.posterior);
          }
          return Math.abs(e.entropy(m.prior) - after - e.expectedInformationGain(m, m.prior, q)) < 1e-9;
        });
      });
    },
  },
  {
    label: "Art arda 5.000 aynı sinyalde sayısal çökme yok",
    run() {
      const m = e.createModel(LEVELS[1]);
      const l = e.likelihoods(m, { key: 12, precise: false });
      let belief = m.prior;
      for (let i = 0; i < 5000; i++) belief = e.updateBelief(belief, l, 1).posterior;
      return e.isDistribution(belief);
    },
  },
  {
    label: "ε = 0,5 iken hiçbir tuş bilgi taşımaz",
    run() {
      const m = e.createModel({ ...LEVELS[0], modes: [{ id: "x", prior: 1, epsilon: 0.5 }] });
      return queriesFor(LEVELS[0]).every((q) => e.expectedInformationGain(m, m.prior, q) < 1e-12);
    },
  },
];
