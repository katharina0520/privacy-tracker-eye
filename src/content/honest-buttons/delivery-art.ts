// Local vector artwork: no images or data are fetched from a server.
const SVG_NS = "http://www.w3.org/2000/svg";

function node(tag: string, attrs: Record<string, string>, text?: string): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (text) el.textContent = text;
  return el;
}

/** A yellow courier van facing right. The slogan is repeated below the routes. */
export function deliveryVan(): SVGElement {
  const svg = node("svg", { viewBox: "0 0 170 88", "aria-hidden": "true", focusable: "false" });
  svg.append(
    node("ellipse", { cx: "88", cy: "79", rx: "72", ry: "5", fill: "#08292e", opacity: ".4" }),
    node("rect", { x: "8", y: "17", width: "105", height: "53", rx: "6", fill: "#ffd34f", stroke: "#283337", "stroke-width": "3" }),
    node("path", { d: "M113 32H139L158 51V70H113Z", fill: "#f6b936", stroke: "#283337", "stroke-width": "3", "stroke-linejoin": "round" }),
    node("path", { d: "M121 38H135L147 51H121Z", fill: "#aee2e5", stroke: "#283337", "stroke-width": "2" }),
    node("path", { d: "M13 21H106", stroke: "#ffedaa", "stroke-width": "3", "stroke-linecap": "round" }),
    node("rect", { x: "120", y: "56", width: "9", height: "3", rx: "1", fill: "#283337" }),
    node("rect", { x: "151", y: "56", width: "8", height: "6", rx: "2", fill: "#fff9d6" }),
    node("rect", { x: "7", y: "66", width: "153", height: "6", rx: "2", fill: "#283337" }),
    node("text", { x: "20", y: "42", fill: "#133b40", "font-family": "system-ui, sans-serif", "font-size": "23", "font-weight": "900", "font-style": "italic" }, "DPS"),
    node("text", { x: "17", y: "57", fill: "#283337", "font-family": "system-ui, sans-serif", "font-size": "8", "font-weight": "700" }, "You share. We care.*"),
  );
  for (const x of [36, 132]) {
    const wheel = node("g", { class: "van-wheel", style: `transform-origin: ${x}px 71px` });
    wheel.append(
      node("circle", { cx: String(x), cy: "71", r: "11", fill: "#283337" }),
      node("circle", { cx: String(x), cy: "71", r: "5", fill: "#e6f0e9" }),
      node("path", { d: `M${x - 4} 71H${x + 4}M${x} 67V75`, stroke: "#7b9594", "stroke-width": "2" }),
    );
    svg.appendChild(wheel);
  }
  return svg;
}

/** A taped cardboard parcel for the delivery notification. */
export function parcelPicture(): SVGElement {
  const svg = node("svg", { viewBox: "0 0 72 72", "aria-hidden": "true", focusable: "false" });
  svg.append(
    node("ellipse", { cx: "36", cy: "64", rx: "25", ry: "4", fill: "#c2dcc9" }),
    node("path", { d: "M10 24L35 11L62 24L37 39Z", fill: "#ffdb85", stroke: "#64482e", "stroke-width": "2", "stroke-linejoin": "round" }),
    node("path", { d: "M10 24L37 39V63L10 48Z", fill: "#e2ab56", stroke: "#64482e", "stroke-width": "2", "stroke-linejoin": "round" }),
    node("path", { d: "M37 39L62 24V49L37 63Z", fill: "#c8893f", stroke: "#64482e", "stroke-width": "2", "stroke-linejoin": "round" }),
    node("path", { d: "M20 19L46 33L53 29L27 15Z", fill: "#fff2c7" }),
    node("path", { d: "M46 33L53 29V40L46 44Z", fill: "#f2dfab" }),
    node("path", { d: "M16 35L29 42V51L16 44Z", fill: "#fff9e9" }),
    node("path", { d: "M19 40L26 44M19 43L24 46", stroke: "#64482e", "stroke-width": "1.5" }),
  );
  return svg;
}
