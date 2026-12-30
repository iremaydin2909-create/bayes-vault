/** Doğrulama sayfası: elle çözülmüş örnekler, değişmezler ve canlı Monte Carlo. */
import { h, num, percent } from "./dom.js";
import { EXAMPLES, INVARIANTS } from "../examples.js";
import { LEVELS } from "../levels.js";
import { playAgent } from "../simulation.js";
import { createRng } from "../rng.js";

const mark = (pass) => h("span", { class: pass ? "pass" : "fail" }, pass ? "Geçti" : "Kaldı");

export function mountProof(root) {
  const examples = EXAMPLES.map((ex) => {
    const checks = ex.run();
    return h("article", {}, h("h3", {}, ex.title), h("p", {}, ex.setup),
      h("ol", { class: "working" }, ex.working.map((line) => h("li", {}, line))),
      h("div", { class: "scroll", tabindex: 0, role: "region", "aria-label": `${ex.title} karşılaştırması` }, h("table", {},
        h("thead", {}, h("tr", {}, ["Nicelik", "Elle", "Motor", "Sonuç"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", {}, checks.map((c) => h("tr", {}, h("th", { scope: "row" }, c.label), h("td", {}, num(c.expected, 4)), h("td", {}, num(c.actual, 4)), h("td", {}, mark(c.pass))))))));
  });

  const levelSelect = h("select", { id: "mc-level" }, LEVELS.map((l) => h("option", { value: l.id }, l.name)));
  const progress = h("p", { class: "note", role: "status" }, "Her strateji 1.000 vaka oynar. Birkaç saniye sürer.");
  const out = h("div", { class: "scroll" });
  const button = h("button", { type: "button", class: "primary", onclick: run }, "1.000 vaka oynat");

  function run() {
    const level = LEVELS.find((l) => l.id === levelSelect.value);
    const games = 1000;
    const strategies = [["ortak", "En yüksek beklenen bilgi"], ["rastgele", "Rastgele tuş"]]
      .map(([id, name]) => ({ id, name, rng: createRng(1214), done: 0, correct: 0, confidence: 0, spent: 0 }));
    button.disabled = levelSelect.disabled = true;
    (function chunk() {
      const until = performance.now() + 30;
      let active;
      while ((active = strategies.find((t) => t.done < games)) && performance.now() < until) {
        const r = playAgent(level, active.id, active.rng);
        active.done++; active.correct += r.correct; active.confidence += r.confidence; active.spent += r.spent;
      }
      draw(strategies);
      if (active) {
        progress.textContent = `${strategies.reduce((a, t) => a + t.done, 0)} / ${games * strategies.length} vaka oynandı`;
        setTimeout(chunk);
      } else {
        progress.textContent = "Tamamlandı. Doğruluk ile ortalama güven birbirine yakınsa model kendi belirsizliğini doğru ölçüyor demektir.";
        button.disabled = levelSelect.disabled = false;
      }
    })();
  }
  function draw(strategies) {
    out.replaceChildren(h("table", {},
      h("thead", {}, h("tr", {}, ["Strateji", "Doğruluk", "Ortalama güven", "Harcanan enerji"].map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", {}, strategies.map((t) => {
        const a = t.done ? t.correct / t.done : 0;
        return h("tr", {}, h("th", { scope: "row" }, t.name),
          h("td", {}, t.done ? `${percent(a, 1)} ± ${num(196 * Math.sqrt((a * (1 - a)) / t.done), 1)}` : ""),
          h("td", {}, t.done ? percent(t.confidence / t.done, 1) : ""), h("td", {}, t.done ? num(t.spent / t.done, 1) : ""));
      }))));
  }

  root.replaceChildren(
    h("h1", {}, "Hesap doğru mu?"),
    h("p", { class: "lede" }, "Aşağıdaki sonuçlar kayıtlı değil; sayfa açıldığında oyunun kullandığı motorla yeniden hesaplanır."),
    h("h2", {}, "Elle çözülmüş örnekler"), h("div", { class: "examples" }, examples),
    h("h2", {}, "Her zaman sağlanması gereken özellikler"),
    h("ul", { class: "invariants" }, INVARIANTS.map((inv) => h("li", {}, mark(inv.run()), " ", inv.label))),
    h("h2", {}, "Strateji gerçekten işe yarıyor mu?"),
    h("p", {}, "Beklenen bilgiyi en çok artıran strateji ile rastgele tuş seçen strateji aynı kasada yarışır. Aralıklar %95 güven düzeyindedir."),
    h("div", { class: "buttons" }, h("label", { for: "mc-level" }, "Kasa"), levelSelect, button), progress, out);
}
