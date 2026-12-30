import { mountGame } from "./ui/gameView.js";
import { mountProof } from "./ui/proofView.js";
import { mountModel } from "./ui/modelView.js";
import { randomCaseNumber } from "./gameState.js";
import { levelById } from "./levels.js";

const params = new URLSearchParams(location.search);
const seed = Math.trunc(Number(params.get("vaka")));
mountGame(document.getElementById("view-kasa"), {
  levelId: levelById(params.get("kasa")).id,
  seed: seed >= 1 && seed <= 9999 ? seed : randomCaseNumber(),
  blind: params.get("kor") === "1",
});

const mounts = { dogrulama: mountProof, model: mountModel };
const mounted = new Set();
const buttons = [...document.querySelectorAll("[data-view]")];
function show(view) {
  for (const b of buttons) {
    const active = b.dataset.view === view;
    active ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
    document.getElementById(`view-${b.dataset.view}`).hidden = !active;
  }
  if (mounts[view] && !mounted.has(view)) {
    mounts[view](document.getElementById(`view-${view}`));
    mounted.add(view);
  }
  window.scrollTo(0, 0);
}
buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));
