/** Küçük DOM yardımcıları ve Türkçe sayı biçimleri. */
const SVG_NS = "http://www.w3.org/2000/svg";

function build(node, attrs, children) {
  for (const [name, value] of Object.entries(attrs ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (name === "text") node.textContent = value;
    else node.setAttribute(name, value === true ? "" : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
export const h = (tag, attrs, ...children) => build(document.createElement(tag), attrs, children);
export const s = (tag, attrs, ...children) => build(document.createElementNS(SVG_NS, tag), attrs, children);

export const num = (value, digits = 2) =>
  value.toLocaleString("tr-TR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace("-", "−");
export const percent = (value, digits = 0) => `%${num(value * 100, digits)}`;

export const queryName = (query) =>
  query.key === "cal"
    ? `Kalibrasyon${query.precise ? ", hassas" : ""}`
    : `Tuş ${query.key}${query.precise ? ", hassas" : ""}`;
export const signalName = (evidence) => (evidence === 1 ? "Kabul" : "Ret");
