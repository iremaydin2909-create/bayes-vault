/** Kasa ekranı: kadran, kurallar, sorgu, açma formu, telemetri ve adım dökümü. */
import { h, num, percent, queryName, signalName } from "./dom.js";
import { createDial } from "./dial.js";
import { entropyChart } from "./charts.js";
import { earlyCloseWarning, guidance } from "./guidance.js";
import * as game from "../gameState.js";
import { COST, LEVELS } from "../levels.js";
import { likelihoods, predictive } from "../mathEngine.js";

export function mountGame(root, initial) {
  let g = game.createGame(initial);
  let selected = null, hint = null, guess = null, confidence = 70, openStep = null, highlight = null;

  const dial = createDial({ onSelect: select, onConfirm: () => ask(false) });
  const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
  const setup = h("div", { class: "setup" });
  const meter = h("div", { class: "meter" });
  const tip = h("p", { class: "tip" });
  const action = h("div", { class: "action" });
  const rules = h("div", { class: "rules" });
  const close = h("div", { class: "close-out" });
  const telemetry = h("div", { class: "telemetry" });

  let introOpen = true;
  try { introOpen = localStorage.getItem("bv-intro") !== "kapali"; } catch { /* depolama kapalı olabilir */ }
  const intro = h("details", { class: "intro", open: introOpen, ontoggle: (e) => {
    try { localStorage.setItem("bv-intro", e.currentTarget.open ? "acik" : "kapali"); } catch { /* önemsiz */ }
  } },
    h("summary", {}, "Nasıl oynanır?"),
    h("p", {}, "Kasa, tuşları gizli bir kurala göre kabul eder ya da reddeder. Amacın bu kuralı bulmak."),
    h("ol", {},
      h("li", {}, "Kadrandan bir tuş seç ve Sor'a bas. Kasa Kabul ya da Ret der."),
      h("li", {}, h("strong", {}, "Kasa bazen yalan söyler."), " Şüphelendiğin tuşu yeniden sor."),
      h("li", {}, "Her halka bir kuraldır, harfi sağdaki listededir. Halka parladıkça o kural daha olasıdır."),
      h("li", {}, "Bir kural öne çıkınca onu listeden seç, ne kadar emin olduğunu ayarla ve kasayı aç. Fazla emin olup yanılmak puan kaybettirir.")));

  root.replaceChildren(setup, intro,
    h("div", { class: "bench" },
      h("div", { class: "dial-side" }, meter, tip, dial.node, action),
      h("div", { class: "rule-side" }, rules, close)),
    telemetry, live);

  const hidden = () => g.blind && !g.result;

  function restart(next = {}) {
    g = game.createGame({ levelId: g.level.id, seed: game.randomCaseNumber(), blind: g.blind, ...next });
    selected = hint = guess = openStep = highlight = null;
    confidence = 70;
    dial.reset();
    dial.setHypotheses(g.model.hypotheses);
    syncAddress();
    render();
  }
  /** Adres çubuğu her zaman açık vakayı gösterir; kopyalanan bağlantı aynı kasayı açar. */
  function syncAddress() {
    try {
      const url = new URL(location.href);
      url.searchParams.set("kasa", g.level.id);
      url.searchParams.set("vaka", String(g.seed));
      if (g.blind) url.searchParams.set("kor", "1"); else url.searchParams.delete("kor");
      history.replaceState(null, "", url);
    } catch { /* gömülü önizlemede izin verilmeyebilir */ }
  }
  function select(key) {
    if (g.result || g.energy < 1) return;
    selected = key;
    render();
  }
  function ask(precise) {
    if (selected === null || g.result) return;
    const cost = precise ? COST.precise : COST.normal;
    if (cost > g.energy) return;
    const step = game.ask(g, { key: selected, precise });
    openStep = step.number;
    hint = null;
    render();
    dial.showSignal(step.evidence);
    live.textContent = `${queryName(step.query)}: ${signalName(step.evidence)}. Kalan enerji ${g.energy}.`;
  }
  function advise() {
    const best = game.requestHint(g);
    if (!best) return;
    hint = best.query;
    selected = best.query.key;
    render();
  }
  function open() {
    if (guess === null) return;
    const r = game.commit(g, guess, confidence / 100);
    dial.reset();
    render();
    live.textContent = r.correct ? "Kasa açıldı." : "Kasa kilitli kaldı.";
    close.querySelector("h2")?.focus();
  }

  function renderSetup() {
    const seedInput = h("input", { id: "seed", type: "number", inputmode: "numeric", min: 1, max: 9999, value: g.seed });
    setup.replaceChildren(
      h("div", { class: "levels", role: "group", "aria-label": "Kasa seçimi" },
        LEVELS.map((level) => h("button", { type: "button", "aria-pressed": String(level.id === g.level.id), onclick: () => restart({ levelId: level.id }) }, level.name))),
      h("p", { class: "summary" }, g.level.summary),
      h("form", { class: "case", onsubmit: (e) => {
        e.preventDefault();
        const seed = Math.trunc(Number(seedInput.value));
        restart({ seed: seed >= 1 && seed <= 9999 ? seed : game.randomCaseNumber() });
      } },
        h("label", { for: "seed" }, "Vaka no"), seedInput,
        h("button", { type: "submit", title: "Aynı numara herkese aynı kasayı verir" }, "Vakayı aç"),
        h("button", { type: "button", onclick: () => restart() }, "Yeni vaka"),
        h("label", { class: "check" },
          h("input", { type: "checkbox", checked: g.blind, onchange: (e) => restart({ blind: e.currentTarget.checked, seed: g.seed }) }),
          "Kör mod: olasılıkları gizle")));
  }

  function renderMeter() {
    meter.replaceChildren(
      h("span", { id: "energy-label" }, "Enerji"),
      h("span", { class: "pips", "aria-hidden": "true" },
        Array.from({ length: g.level.budget }, (_, i) => h("i", { class: i < g.energy ? "full" : "" }))),
      h("strong", {}, `${g.energy} / ${g.level.budget}`));
  }

  function renderAction() {
    tip.textContent = guidance(g);
    if (g.result) {
      action.replaceChildren(h("p", {}, "Vaka sonuçlandı. Aşağıdaki dökümden adımları inceleyebilirsin."));
      return;
    }
    if (g.energy === 0) {
      action.replaceChildren(h("p", {}, "Enerji bitti. Listeden en olası bulduğun kuralı seç ve kasayı aç."));
      return;
    }
    const lines = [];
    if (selected === null) lines.push(h("p", {}, "Denemek için kadrandan bir tuş seç."));
    else if (selected === "cal") lines.push(h("p", {}, h("strong", {}, "Kalibrasyon seçili."), " Doğru yanıtı Kabul olan bir soru: kuralı değil, kasanın karakterini sınar."));
    else {
      const yes = g.model.hypotheses.filter((x) => x.theta(selected) === 1).map((x) => x.id);
      const ramp = g.model.hypotheses.find((x) => x.id === "R");
      lines.push(h("p", {}, h("strong", {}, `Tuş ${selected} seçili.`),
        yes.length ? ` Kabul eden kurallar: ${yes.join(", ")}.` : " Hiçbir kesin kural bunu kabul etmiyor.",
        ramp ? ` Rampa: ${percent(ramp.theta(selected))}.` : "",
        hidden() ? "" : ` Kasanın Kabul deme olasılığı ${percent(predictive(g.belief, likelihoods(g.model, { key: selected, precise: false })))}.`));
    }
    if (hint) lines.push(h("p", { class: "advice" }, `Danışman: ${queryName(hint)}. Bu adımın verimlilik kredisi yarıya indi.`));
    action.replaceChildren(...lines, h("div", { class: "buttons" },
      h("button", { type: "button", class: "primary", disabled: selected === null, onclick: () => ask(false) }, "Sor (1 enerji)"),
      h("button", { type: "button", disabled: selected === null || g.energy < COST.precise, title: "Üç okumanın çoğunluğu alınır", onclick: () => ask(true) }, "Hassas sor (2 enerji)"),
      g.level.calibration && h("button", { type: "button", "aria-pressed": String(selected === "cal"), onclick: () => select("cal") }, "Kalibrasyon"),
      !g.blind && h("button", { type: "button", disabled: g.hinted, onclick: advise }, "Danışman")));
  }

  function renderRules() {
    const belief = game.hypothesisBelief(g);
    const show = !hidden();
    const rows = g.model.hypotheses.map((hyp, i) => {
      const accepts = typeof selected === "number" ? hyp.theta(selected) : null;
      const row = h("label", { class: `rule${g.result && g.truth.hi === i ? " truth" : ""}`,
        onmouseenter: () => { highlight = i; renderDial(); }, onmouseleave: () => { highlight = null; renderDial(); } },
        h("input", { type: "radio", name: "guess", value: i, checked: guess === i, disabled: Boolean(g.result),
          onchange: () => { guess = i; renderClose(); } }),
        h("span", { class: "letter" }, hyp.id),
        h("span", { class: "rule-name" }, hyp.name, h("small", {}, hyp.detail)),
        h("span", { class: "bar", "aria-hidden": "true" }, h("i", { style: `--p:${show ? belief[i] : 0}` })),
        h("span", { class: "value" }, show ? percent(belief[i], 1) : "gizli"));
      if (accepts !== null && accepts > 0) row.classList.add("accepts");
      return row;
    });
    const parts = [h("h2", {}, "Hangi kural geçerli?"), !hidden() && h("p", { class: "note" }, "Yüzdesi yüksek olan kuralın halkası daha parlaktır."), h("div", { class: "rule-list", role: "radiogroup", "aria-label": "Kurallar" }, rows)];
    if (g.model.modes.length > 1) {
      const modes = game.modeBelief(g);
      parts.push(h("h3", {}, "Kasanın karakteri"), h("dl", { class: "modes" }, g.model.modes.map((m, i) =>
        h("div", { class: g.result && g.truth.mi === i ? "truth" : "" },
          h("dt", {}, m.name, h("small", {}, `yanıtların ${percent(m.epsilon)}'${suffix(m.epsilon)} ters`)),
          h("dd", {}, h("span", { class: "bar", "aria-hidden": "true" }, h("i", { style: `--p:${show ? modes[i] : 0}` })), h("span", { class: "value" }, show ? percent(modes[i], 1) : "gizli"))))));
    }
    // Yazı alanlarının odağını korumak için yalnızca çubuklar canlandırılır.
    const old = [...rules.querySelectorAll(".bar i")].map((n) => n.style.getPropertyValue("--p"));
    rules.replaceChildren(...parts.filter(Boolean));
    const bars = [...rules.querySelectorAll(".bar i")];
    if (old.length === bars.length) {
      const target = bars.map((n) => n.style.getPropertyValue("--p"));
      bars.forEach((n, i) => n.style.setProperty("--p", old[i]));
      void rules.offsetWidth;
      bars.forEach((n, i) => n.style.setProperty("--p", target[i]));
    }
  }

  function renderClose() {
    if (g.result) return renderResult();
    const output = h("output", { for: "confidence" }, `%${confidence}`);
    const effect = h("p", { class: "effect" });
    const showEffect = () => {
      const c = confidence / 100;
      effect.textContent = `Doğruysa ${signed(60 * (2 * c - c * c))}, yanlışsa ${signed(-60 * c * c)} puan.`;
    };
    showEffect();
    close.replaceChildren(
      h("label", { for: "confidence" }, "Ne kadar eminsin? ", output),
      h("input", { id: "confidence", type: "range", min: 0, max: 100, step: 1, value: confidence, oninput: (e) => {
        confidence = Number(e.currentTarget.value); output.textContent = `%${confidence}`; showEffect();
      } }),
      effect,
      h("p", { class: "early", role: "status" }, earlyCloseWarning(g, guess)),
      h("button", { type: "button", class: "primary", disabled: guess === null, onclick: open },
        guess === null ? "Önce bir kural seç" : `${g.model.hypotheses[guess].id} kuralıyla kasayı aç`));
  }
  const signed = (v) => (v >= 0 ? "+" : "−") + num(Math.abs(v), 0);

  function renderResult() {
    const r = g.result, truth = g.model.hypotheses[g.truth.hi], mode = g.model.modes[g.truth.mi];
    const gap = r.confidence - r.posteriorOfChoice;
    const calibration = Math.abs(gap) < 0.1
      ? "Güvenin hesaplanan olasılıkla uyumluydu."
      : gap > 0 ? "Kanıtın desteklediğinden daha emindin." : "Kanıt, söylediğinden daha güçlüydü.";
    close.replaceChildren(
      h("h2", { tabindex: -1 }, r.correct ? "Kasa açıldı" : "Kasa kilitli kaldı"),
      h("p", {}, `Geçerli kural: ${truth.id}, ${truth.name}. `,
        g.model.modes.length > 1 ? `Kasanın karakteri: ${mode.name.toLocaleLowerCase("tr")}. ` : "",
        g.steps.length ? `${g.steps.length} sinyalin ${r.lies} tanesi tersti.` : "Hiç soru sormadın."),
      h("p", {}, `Bildirdiğin güven ${percent(r.confidence)}, seçtiğin kuralın sonsal olasılığı ${percent(r.posteriorOfChoice, 1)}. ${calibration}`),
      h("dl", { class: "score" },
        [["Doğruluk ve güven", r.points.confidence], ["Sorgu verimliliği", r.points.efficiency], ["Kalan enerji", r.points.economy]]
          .map(([name, v]) => h("div", {}, h("dt", {}, name), h("dd", {}, signed(v)))),
        h("div", { class: "total" }, h("dt", {}, "Toplam"), h("dd", {}, `${num(r.total, 0)} / 100`))),
      h("button", { type: "button", class: "primary", onclick: () => restart() }, "Yeni vaka"));
  }

  function renderTelemetry() {
    if (hidden()) {
      telemetry.replaceChildren(h("p", { class: "empty" }, g.steps.length
        ? `Kör mod açık. Sinyaller: ${g.steps.map((x) => `${queryName(x.query)} ${signalName(x.evidence)}`).join("; ")}. Hesap dökümü kasayı açınca görünür.`
        : "Kör mod açık. Entropi ve hesap dökümü kasayı açınca görünür."));
      return;
    }
    const start = g.steps.length ? g.steps[0].entropyBefore : game.currentEntropy(g);
    const values = [start, ...g.steps.map((x) => x.entropyAfter)];
    const chart = h("section", { class: "entropy" }, h("h2", {}, "Belirsizlik (bit)"),
      entropyChart(values, Math.ceil(Math.log2(g.model.hypotheses.length)), openStep),
      h("p", { class: "note" }, "Yatay eksen: sorulan soru sayısı"));
    if (!g.steps.length) {
      telemetry.replaceChildren(chart, h("section", { class: "log" }, h("h2", {}, "Hamleler"),
        h("p", { class: "empty" }, "İlk sorunu sorduğunda her adımın hesabı burada açılır.")));
      return;
    }
    const log = h("section", { class: "log" }, h("h2", {}, "Hamleler"), h("div", { class: "scroll", tabindex: 0, role: "region", "aria-label": "Hamle tablosu" }, h("table", {},
      h("thead", {}, h("tr", {}, ["Sorgu", "Sinyal", "Beklenen bit", "Gerçekleşen", "Verim"].map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", {}, g.steps.map((step) => h("tr", { class: step.number === openStep ? "open" : "" },
        h("th", { scope: "row" }, h("button", { type: "button", "aria-pressed": String(step.number === openStep), onclick: () => { openStep = step.number; renderTelemetry(); } }, `${step.number}. ${queryName(step.query)}`)),
        h("td", {}, signalName(step.evidence), g.result && step.flipped ? h("small", { class: "lie" }, " ters") : ""),
        h("td", {}, num(step.eig, 3)), h("td", {}, num(step.entropyDrop, 3)), h("td", {}, percent(step.efficiency))))))));
    // openStep boş ya da geçersizse son adım açılır; steps burada her zaman doludur.
    const step = g.steps.find((x) => x.number === openStep) ?? g.steps.at(-1);
    telemetry.replaceChildren(chart, log, breakdown(step));
  }

  function breakdown(step) {
    const lead = step.posteriorH.indexOf(Math.max(...step.posteriorH));
    const leadHyp = g.model.hypotheses[lead];
    const p = step.priorH[lead], l = step.likelihoodH[lead], ev = step.evidenceProbability;
    const signal = signalName(step.evidence);
    const best = step.best.query;
    const isBest = step.rate >= step.best.rate - 1e-9;
    return h("section", { class: "why" },
      h("h2", {}, "Neden bu posterior?"),
      h("p", {}, `${step.number}. adım: ${queryName(step.query)}, kasa ${signal} dedi. Bu yanıtın önceden beklenen olasılığı `, h("strong", {}, percent(ev, 1)), "."),
      h("p", { class: "formula" }, `P(${leadHyp.id} | ${signal}) = ${num(p, 4)} × ${num(l, 4)} ÷ ${num(ev, 4)} = `, h("strong", {}, num(step.posteriorH[lead], 4))),
      h("p", {}, `Tabloyu soldan sağa oku: önsel × P(${signal} | kural) = çarpım. Her çarpım, çarpımların toplamına (${num(ev, 4)}) bölününce sonsal çıkar.`),
      h("div", { class: "scroll", tabindex: 0, role: "region", "aria-label": "Hesap tablosu" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Kural", "Önsel", `P(${signal} | kural)`, "Çarpım", "Sonsal"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", {}, g.model.hypotheses.map((hyp, i) => h("tr", { class: i === lead ? "open" : "" },
          h("th", { scope: "row" }, `${hyp.id}  ${hyp.name}`),
          h("td", {}, num(step.priorH[i], 4)), h("td", {}, num(step.likelihoodH[i], 4)),
          h("td", {}, num(step.priorH[i] * step.likelihoodH[i], 4)), h("td", {}, num(step.posteriorH[i], 4))))),
        h("tfoot", {}, h("tr", {}, h("th", { scope: "row" }, "Toplam"), h("td", {}, num(1, 4)), h("td", {}, ""), h("td", {}, num(ev, 4)), h("td", {}, num(step.posteriorH.reduce((a, b) => a + b, 0), 4)))))),
      g.model.modes.length > 1 && h("p", { class: "note" }, "Kasanın karakteri bilinmediği için P(sinyal | kural), üç karakterin o anki olasılıklarıyla ağırlıklı ortalamasıdır."),
      h("p", {}, step.entropyDrop >= 0
        ? `Entropi ${num(step.entropyBefore, 3)} bitten ${num(step.entropyAfter, 3)} bite indi.`
        : `Entropi ${num(step.entropyBefore, 3)} bitten ${num(step.entropyAfter, 3)} bite çıktı. Şaşırtıcı bir sinyal belirsizliği geçici olarak artırabilir; ortalamada düşüş kesindir.`,
        isBest ? " Seçtiğin sorgu enerji başına en çok bilgiyi veren sorguydu." : ` O anda enerji başına en çok bilgiyi verecek sorgu: ${queryName(best)} (${num(step.best.rate, 3)} bit; seninki ${num(step.rate, 3)}).`,
        step.hinted ? " Danışman kullandığın için verim yarıya indi." : ""));
  }

  function renderDial() {
    dial.update({
      belief: hidden() ? null : game.hypothesisBelief(g), selected, hint: hint?.key ?? null,
      disabled: Boolean(g.result) || g.energy === 0, entropy: hidden() ? null : game.currentEntropy(g),
      highlight, truth: g.result ? g.truth.hi : null, history: g.steps,
    });
  }
  function render() { renderSetup(); renderMeter(); renderAction(); renderRules(); renderClose(); renderTelemetry(); renderDial(); }

  dial.setHypotheses(g.model.hypotheses);
  syncAddress();
  render();
}

/** Yüzdeden sonra gelen iyelik eki: %10'u, %30'u, %90'ı. */
function suffix(epsilon) {
  return { 10: "u", 30: "u", 90: "ı" }[Math.round(epsilon * 100)] ?? "i";
}
