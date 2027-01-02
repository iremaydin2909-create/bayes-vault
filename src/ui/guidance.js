/**
 * Oyun sırasındaki yönlendirme: o ana uygun tek bir cümle.
 * Kullanıcı denemesinde K2 kasanın yalan söyleyebildiğini unuttu, K1 ise kasa hiç yalan söylemediği
 * halde yanıtlara güvenemedi. Hatırlatma bu yüzden kadranın üstünde durur ve yalanın sıklığını da söyler.
 * Kör modda olasılıklara dayanan ipucu verilmez.
 */
import { hypothesisBelief } from "../gameState.js";

const READY = 0.9;      // bu olasılıkta kasayı açma önerilir
const EARLY = 0.7;      // seçilen kural bunun altındaysa kapatmadan önce uyarılır
const SURPRISE = 0.45;  // yanıtın önceden beklenen olasılığı bunun altındaysa şaşırtıcıdır

export function guidance(game) {
  if (game.result || game.energy === 0) return "";
  const last = game.steps.at(-1);
  if (!last) return "Başlamak için kadrandan bir tuş seç. Birkaç parlak halkaya birden değen bir tuş iyi başlangıçtır.";

  const belief = hypothesisBelief(game);
  const lead = belief.indexOf(Math.max(...belief));
  if (!game.blind && belief[lead] >= READY)
    return `${game.model.hypotheses[lead].name} kuralı öne çıktı. Yeterli bulduysan kuralı seç, güvenini ayarla ve kasayı aç.`;

  const { key } = last.query;
  const sameKey = game.steps.filter((step) => step.query.key === key);
  const contradicts = new Set(sameKey.map((step) => step.evidence)).size > 1;
  const name = key === "cal" ? "Kalibrasyon" : `Tuş ${key}`;
  if (contradicts) return `${name} iki farklı yanıt verdi, yani kasa bunlardan birinde yalan söylemiş olabilir. Bir kez daha sormak işi netleştirir.`;
  if (!game.blind && last.evidenceProbability < SURPRISE)
    return "Bu yanıt pek beklenmiyordu, yalan olabilir. Aynı tuşu yeniden sorarak sınayabilirsin.";
  return honesty(game);
}

/**
 * Erken kapanış uyarısı: seçilen kural henüz zayıfken ve enerji varken gösterilir.
 * K2 ve K4 kasayı yanlış kuralla kapattı; K4'ün bunu yaparken enerjisinin çoğu duruyordu.
 */
export function earlyCloseWarning(game, guess) {
  if (guess === null || game.result || game.blind || game.energy === 0) return "";
  const p = hypothesisBelief(game)[guess];
  if (p >= EARLY) return "";
  return `Bu kuralın olasılığı şu an %${Math.round(p * 100)} ve ${game.energy} enerjin var. Kapatmadan önce birkaç soru daha sorabilirsin.`;
}

/** Yalanın sıklığı: ne fazla güven ne fazla şüphe. */
function honesty(game) {
  const { modes } = game.model;
  if (modes.length > 1) return "Bu kasanın ne sıklıkta yalan söylediği de gizli. Kalibrasyon, doğru yanıtı bilinen bir soruyla bunu sınar.";
  const lies = { 1: "1'i", 3: "3'ü" }[Math.round(modes[0].epsilon * 10)];
  return `Yanıtların çoğu doğru, yaklaşık 10 taneden ${lies} yalandır. Olasılıklar bunu hesaba katar; şüphelendiğin tuşu yeniden sorabilirsin.`;
}
