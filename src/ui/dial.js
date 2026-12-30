/**
 * Kasa kadranı. 24 tuş çevrede, her kural bir halkadır.
 * Halkanın dolu dilimleri o kuralın kabul ettiği tuşlardır; parlaklığı kuralın sonsal olasılığıdır.
 * İyi bir soru, parlak halkaları ikiye bölen tuştur.
 */
import { s, num, signalName } from "./dom.js";
import { KEYS } from "../levels.js";

const SIZE = 560, C = SIZE / 2;
const GAP = 16; // derece: üstte halka harfleri için boşluk
const SWEEP = (360 - GAP) / KEYS.length;
const HUB = 74, RING_INNER = 86, RING_OUTER = 212, KEY_INNER = 219, KEY_OUTER = 268;

const point = (radius, degrees) => {
  const a = ((degrees - 90) * Math.PI) / 180;
  return `${(C + radius * Math.cos(a)).toFixed(2)} ${(C + radius * Math.sin(a)).toFixed(2)}`;
};
function sector(r0, r1, from, to) {
  return `M${point(r1, from)}A${r1} ${r1} 0 0 1 ${point(r1, to)}L${point(r0, to)}A${r0} ${r0} 0 0 0 ${point(r0, from)}Z`;
}
const start = (key) => GAP / 2 + (key - 1) * SWEEP;

export function createDial({ onSelect, onConfirm }) {
  const svg = s("svg", { viewBox: `0 0 ${SIZE} ${SIZE}`, class: "dial", role: "group", "aria-label": "Kasa kadranı: 1 ile 24 arası tuşlar" });
  const spoke = s("path", { class: "spoke", d: "" });
  const rings = s("g", { "aria-hidden": "true" });
  const keys = s("g");
  const hubTop = s("text", { x: C, y: C - 8, class: "hub-main" });
  const hubSub = s("text", { x: C, y: C + 22, class: "hub-sub" });
  const hub = s("g", { "aria-hidden": "true" }, s("circle", { cx: C, cy: C, r: HUB, class: "hub" }), hubTop, hubSub);
  svg.append(rings, spoke, keys, hub);

  const keyNodes = new Map();
  let focusKey = 1;
  for (const key of KEYS) {
    const a = start(key), mid = a + SWEEP / 2;
    const [tx, ty] = point((KEY_INNER + KEY_OUTER) / 2, mid).split(" ");
    const node = s("g", {
      class: "key", role: "button", tabindex: key === 1 ? 0 : -1, "aria-pressed": "false", "aria-label": `Tuş ${key}`,
      onclick: () => { move(key, false); onSelect(key); },
      onkeydown: (event) => {
        const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (delta) { event.preventDefault(); move(((key - 1 + delta + 24) % 24) + 1, true); }
        else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (node.getAttribute("aria-pressed") === "true" && event.key === "Enter") onConfirm();
          else onSelect(key);
        }
      },
    },
    s("path", { d: sector(KEY_INNER, KEY_OUTER, a + 0.5, a + SWEEP - 0.5) }),
    s("text", { x: tx, y: ty, dy: ".35em" }, String(key)));
    keyNodes.set(key, node);
    keys.append(node);
  }
  function move(key, focus) {
    keyNodes.get(focusKey).setAttribute("tabindex", "-1");
    focusKey = key;
    keyNodes.get(key).setAttribute("tabindex", "0");
    if (focus) keyNodes.get(key).focus();
  }

  let ringNodes = [];
  function setHypotheses(hypotheses) {
    rings.replaceChildren();
    const width = (RING_OUTER - RING_INNER) / hypotheses.length;
    ringNodes = hypotheses.map((hyp, index) => {
      const r1 = RING_OUTER - index * width, r0 = r1 - width + 2.5;
      const cells = KEYS.map((key) => {
        const theta = hyp.theta(key);
        const a = start(key);
        return s("path", { d: sector(r0, r1, a + 0.5, a + SWEEP - 0.5), class: theta > 0 ? "cell" : "cell off", style: theta > 0 ? `--theta:${theta}` : null });
      });
      const label = s("text", { x: C, y: C - (r0 + r1) / 2, dy: ".35em", class: "ring-label" }, hyp.id);
      const ring = s("g", { class: "ring" }, cells, label);
      rings.append(ring);
      return ring;
    });
  }

  let signalTimer = 0;
  return {
    node: svg,
    setHypotheses,
    /** belief null ise (kör mod) bütün halkalar aynı parlaklıkta kalır. */
    update({ belief, selected, hint, disabled, entropy, highlight, truth, history }) {
      const max = belief ? Math.max(...belief) : 1;
      ringNodes.forEach((ring, i) => {
        ring.style.setProperty("--light", belief ? (0.1 + 0.9 * (belief[i] / max)).toFixed(3) : "0.6");
        ring.classList.toggle("highlight", highlight === i || truth === i);
      });
      keyNodes.forEach((node, key) => {
        node.setAttribute("aria-pressed", String(selected === key));
        node.setAttribute("aria-disabled", String(disabled));
        node.classList.toggle("hint", hint === key);
        const seen = history.filter((step) => step.query.key === key).map((step) => signalName(step.evidence));
        node.classList.toggle("asked", seen.length > 0);
        node.setAttribute("aria-label", `Tuş ${key}${seen.length ? `, önceki yanıt: ${seen.join(", ")}` : ""}${hint === key ? ", danışman önerisi" : ""}`);
      });
      spoke.setAttribute("d", typeof selected === "number"
        ? sector(RING_INNER - 3, RING_OUTER + 3, start(selected), start(selected) + SWEEP) : "");
      if (!svg.classList.contains("signal")) {
        hubTop.textContent = entropy === null ? "?" : num(entropy);
        hubSub.textContent = entropy === null ? "entropi gizli" : "bit belirsizlik";
      }
      this.rest = () => {
        hubTop.textContent = entropy === null ? "?" : num(entropy);
        hubSub.textContent = entropy === null ? "entropi gizli" : "bit belirsizlik";
      };
    },
    showSignal(evidence) {
      clearTimeout(signalTimer);
      svg.classList.remove("signal", "accept", "reject");
      void svg.getBoundingClientRect(); // animasyonu yeniden başlatır
      svg.classList.add("signal", evidence ? "accept" : "reject");
      hubTop.textContent = signalName(evidence);
      hubSub.textContent = "kasanın yanıtı";
      signalTimer = setTimeout(() => { svg.classList.remove("signal", "accept", "reject"); this.rest?.(); }, 1500);
    },
    reset() { clearTimeout(signalTimer); svg.classList.remove("signal", "accept", "reject"); },
  };
}
