/** Bağımlılıksız SVG çizgi grafikleri. */
import { s, num } from "./dom.js";

/** Entropi basamak grafiği: her sorgudan sonra H(P). */
export function entropyChart(values, maxBits, selectedStep) {
  const W = 560, H = 190, L = 34, R = 14, T = 14, B = 28;
  const slots = Math.max(6, values.length - 1);
  const x = (i) => L + (i / slots) * (W - L - R);
  const y = (v) => T + (1 - v / maxBits) * (H - T - B);
  const ticks = [];
  for (let b = 0; b <= maxBits + 1e-9; b++) ticks.push(b);
  let path = `M${x(0)} ${y(values[0])}`;
  for (let i = 1; i < values.length; i++) path += `L${x(i)} ${y(values[i])}`;
  const area = `${path}L${x(values.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`;
  return s("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img",
    "aria-label": `Entropi: başlangıçta ${num(values[0])} bit, şimdi ${num(values.at(-1))} bit.` },
    ticks.map((b) => [s("line", { x1: L, x2: W - R, y1: y(b), y2: y(b), class: "grid" }),
      s("text", { x: L - 8, y: y(b), dy: ".35em", class: "tick end" }, String(b))]).flat(),
    s("path", { d: area, class: "area" }), s("path", { d: path, class: "line" }),
    values.map((v, i) => s("circle", { cx: x(i), cy: y(v), r: i === selectedStep ? 6 : 3.5, class: i === selectedStep ? "dot on" : "dot" },
      s("title", {}, `${i === 0 ? "Başlangıç" : `${i}. sorgu`}: ${num(v)} bit`))),
    Array.from({ length: slots + 1 }, (_, i) => i).filter((i) => slots <= 9 || i % 2 === 0)
      .map((i) => s("text", { x: x(i), y: H - 8, class: "tick mid" }, String(i))));
}

/** Kanal kapasitesi: normal okuma ile hassas okumanın enerji başına bit karşılaştırması. */
export function capacityChart(normal, precise, epsilon, crossing) {
  const W = 640, H = 300, L = 44, R = 16, T = 14, B = 42;
  const x = (e) => L + e * (W - L - R);
  const y = (v) => T + (1 - v) * (H - T - B);
  const trace = (f) => Array.from({ length: 201 }, (_, i) => `${i ? "L" : "M"}${x(i / 200).toFixed(1)} ${y(f(i / 200)).toFixed(1)}`).join("");
  return s("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img",
    "aria-label": `Hata olasılığı ${num(epsilon)} iken normal okuma enerji başına ${num(normal(epsilon), 3)} bit, hassas okuma ${num(precise(epsilon), 3)} bit taşır.` },
    [0, 0.5, 1].map((v) => [s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" }),
      s("text", { x: L - 8, y: y(v), dy: ".35em", class: "tick end" }, num(v, 1))]).flat(),
    [0, 0.25, 0.5, 0.75, 1].map((e) => s("text", { x: x(e), y: H - 22, class: "tick mid" }, num(e))),
    s("text", { x: x(0.5), y: H - 4, class: "tick mid" }, "Çevirme olasılığı ε"),
    [crossing, 1 - crossing].map((e) => s("line", { x1: x(e), x2: x(e), y1: y(0), y2: y(1), class: "cross" })),
    s("path", { d: trace(normal), class: "line bone" }), s("path", { d: trace(precise), class: "line" }),
    s("line", { x1: x(epsilon), x2: x(epsilon), y1: y(0), y2: y(1), class: "cursor" }),
    s("circle", { cx: x(epsilon), cy: y(normal(epsilon)), r: 6, class: "dot bone" }),
    s("circle", { cx: x(epsilon), cy: y(precise(epsilon)), r: 6, class: "dot on" }));
}
