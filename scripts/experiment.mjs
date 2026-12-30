/** Rapordaki sayıları yeniden üretir: docs/deney-sonuclari.json */
import { writeFile } from "node:fs/promises";
import { LEVELS } from "../src/levels.js";
import { runExperiment } from "../src/simulation.js";

const GAMES = 5000, SEED = 1214;
const r = (v, d = 4) => Number(v.toFixed(d));
const pack = (x) => ({ dogruluk: r(x.accuracy), standartHata: r(x.standardError), ortalamaGuven: r(x.meanConfidence), harcananEnerji: r(x.meanSpent, 2) });
const out = { vakaSayisi: GAMES, tohum: SEED, stratejiler: {}, gurultuDuyarliligi: [], butceDuyarliligi: [] };
for (const level of LEVELS) {
  out.stratejiler[level.id] = {};
  for (const s of ["ortak", "kural", "rastgele"]) out.stratejiler[level.id][s] = pack(runExperiment(level, s, GAMES, SEED));
}
const noisy = LEVELS[1];
for (const shift of [-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15])
  out.gurultuDuyarliligi.push({ varsayilan: 0.28, gercek: r(0.28 + shift, 2), ...pack(runExperiment(noisy, "ortak", GAMES, SEED, { trueEpsilonShift: shift })) });
for (const budget of [6, 12, 18, 24, 30])
  out.butceDuyarliligi.push({ butce: budget, eig: pack(runExperiment({ ...noisy, budget }, "ortak", GAMES, SEED)), rastgele: pack(runExperiment({ ...noisy, budget }, "rastgele", GAMES, SEED)) });
await writeFile(new URL("../docs/deney-sonuclari.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out));
