/** Model sayfası: formüller ve etkileşimli kanal kapasitesi grafiği. */
import { h, num } from "./dom.js";
import { capacityChart } from "./charts.js";
import { binaryEntropy, refineEpsilon } from "../mathEngine.js";
import { COST } from "../levels.js";

const normal = (e) => (1 - binaryEntropy(e)) / COST.normal;
const precise = (e) => (1 - binaryEntropy(refineEpsilon(e))) / COST.precise;

/** Hassas okumanın enerji başına normal okumayı yakaladığı ε, ikiye bölme yöntemiyle. */
export function crossingEpsilon() {
  let low = 0.01, high = 0.45;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (precise(mid) > normal(mid)) high = mid; else low = mid;
  }
  return (low + high) / 2;
}

export function mountModel(root) {
  const crossing = crossingEpsilon();
  const holder = h("div", {});
  const reading = h("p", { class: "reading", "aria-live": "polite" });
  const output = h("output", { for: "eps" });
  const slider = h("input", { id: "eps", type: "range", min: 0, max: 100, step: 1, value: 30, oninput: draw });
  function draw() {
    const e = Number(slider.value) / 100;
    output.textContent = num(e);
    holder.replaceChildren(capacityChart(normal, precise, e, crossing));
    const a = normal(e), b = precise(e);
    reading.textContent = Math.abs(e - 0.5) < 1e-9
      ? "Kasa yazı tura atıyor. Hiçbir soru bilgi taşımaz."
      : `Normal okuma ${num(a, 3)}, hassas okuma ${num(b, 3)} bit/enerji. ${b > a ? "Hassas okumaya değer." : "Normal okuma daha verimli."}${e > 0.5 ? " Kasa çoğunlukla ters konuşuyor; bunu bilen için bu da bilgidir." : ""}`;
  }
  const row = (formula, text) => h("div", {}, h("dt", {}, formula), h("dd", {}, text));
  const sub = (t) => h("sub", {}, t);
  const frag = (...nodes) => h("span", {}, ...nodes);

  root.replaceChildren(
    h("h1", {}, "Kasa nasıl düşünüyor?"),
    h("p", { class: "lede" }, "Oyunun bütün çubukları, puanları ve önerileri aşağıdaki beş bağıntıdan çıkar."),
    h("dl", { class: "formulas" },
      row(frag("P(Kabul | h, m, x) = θ", sub("h"), "(x)·(1 − ε", sub("m"), ") + (1 − θ", sub("h"), "(x))·ε", sub("m")),
        "Sinyal. θ, h kuralının x tuşunu kabul etme olasılığıdır; ε, m karakterindeki kasanın yanıtı ters çevirme olasılığıdır."),
      row(frag("P(h, m | e) = P(e | h, m, x)·P(h, m) ÷ P(e | x)"),
        "Bayes kuralı. Her sinyalden sonra kural ve karakter birlikte güncellenir. Payda bütün durumların toplamıdır ve olasılıkları 1'e tamamlar."),
      row(frag("H(P) = −Σ P(h)·log", sub("2"), " P(h)"),
        "Shannon entropisi. Kadranın ortasındaki sayı: kuralı bulmak için gereken bilgi, bit cinsinden."),
      row(frag("EIG(x) = H(E | x) − Σ P(h, m)·H(E | h, m, x)"),
        "Beklenen bilgi kazancı. Yanıtın toplam belirsizliğinden yalnızca gürültüye ait olan kısım çıkarılır."),
      row(frag("η = [EIG(x) ÷ maliyet(x)] ÷ max [EIG ÷ maliyet]"),
        "Verimlilik. Seçtiğin sorgunun enerji başına bilgisi, o anda mümkün olan en iyi sorguyla karşılaştırılır.")),
    h("h2", {}, "Hassas okumaya ne zaman değer?"),
    h("p", {}, `Hassas okuma iki enerji ister: aynı yanıt üç kez okunur ve çoğunluk alınır, böylece hata olasılığı ε yerine 3ε² − 2ε³ olur. İki eğri ε = ${num(crossing, 3)} ve ε = ${num(1 - crossing, 3)} noktalarında kesişir. Aradaki gürültülü bölgede hassas okuma, dışarıda normal okuma daha verimlidir.`),
    h("div", { class: "legend" }, h("span", { class: "bone" }, "Normal okuma"), h("span", {}, "Hassas okuma")),
    holder,
    h("label", { for: "eps" }, "Çevirme olasılığı ε ", output), slider, reading);
  draw();
}
