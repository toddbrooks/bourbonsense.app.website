// Lays out the viewer's screens with DOM calls (browser only). All shared text goes in through textContent, never as
// markup, so a note can't inject anything into the page. Words and numbers come from model.ts (tested in Node).
                                                      
import { labelPlacement, polygonPoints, RING_LEVELS } from "./radar.js";

const SVG = "http://www.w3.org/2000/svg";

                                                      

function el(tag        , attrs                         = {}, ...children         )              {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of children) if (c) node.append(c);
  return node;
}

function svg(tag        , attrs                         = {}, ...children         )             {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of children) if (c) node.append(c);
  return node;
}

function sectionHead(title        , trailing         )              {
  return el("div", { class: "section-head" }, el("h2", {}, title), trailing ? el("span", { class: "label" }, trailing) : null);
}

function button(text        , kind                         , onClick             , href         )              {
  const b = href ? el("a", { class: `button ${kind}`, href }, text) : el("button", { class: `button ${kind}`, type: "button" }, text);
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

/** Five stars in the accent color, half steps (StarRating); hidden from screen readers, which hear the text. */
function stars(halfStars        , text        , spoken        )              {
  const box = el("span", { class: "stars", role: "img", "aria-label": spoken });
  const path = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";
  for (let i = 0; i < 5; i++) {
    const fill = halfStars >= (i + 1) * 2 ? 1 : halfStars === i * 2 + 1 ? 0.5 : 0;
    const star = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
    star.append(svg("path", { d: path, fill: "none", stroke: "var(--accent)", "stroke-width": "1.5", "stroke-linejoin": "round" }));
    if (fill > 0) {
      const clip = svg("clipPath", { id: `star-${i}` }, svg("rect", { x: "0", y: "0", width: String(24 * fill), height: "24" }));
      star.append(svg("defs", {}, clip), svg("path", { d: path, fill: "var(--accent)", "clip-path": `url(#star-${i})` }));
    }
    box.append(star);
  }
  box.append(el("span", { class: "value", "aria-hidden": "true" }, text));
  return box;
}

/** The signature radar (SV-1, decision 0009): rings 1–5, spokes, mono axis labels, the plot as an ink outline over the
 *  red wash. The drawing is hidden; its label speaks each axis (A11Y-2). */
function radar(stage           )             {
  const size = 320;
  const c = { x: size / 2, y: size / 2 };
  const r = size / 2 * 0.66;
  const n = stage.axes.length;
  const root = svg("svg", { class: "radar", viewBox: `0 0 ${size} ${size}`, role: "img", "aria-label": stage.spoken });
  for (const level of RING_LEVELS) {
    root.append(svg("polygon", { class: level === 1 ? "ring outer" : "ring", points: polygonPoints(Array(n).fill(level), c, r) }));
  }
  for (let i = 0; i < n; i++) {
    const p = polygonPoints(Array(n).fill(1), c, r).split(" ")[i].split(",");
    root.append(svg("line", { class: "spoke", x1: String(c.x), y1: String(c.y), x2: p[0], y2: p[1] }));
  }
  root.append(svg("polygon", { class: "plot", points: polygonPoints(stage.scores, c, r) }));
  stage.axes.forEach((name, i) => {
    const at = labelPlacement(i, n, c, r, 8);
    root.append(svg("text", {
      class: "axis", x: at.x.toFixed(1), y: at.y.toFixed(1), "text-anchor": at.anchor, "dominant-baseline": at.baseline,
      "aria-hidden": "true",
    }, name.toUpperCase()));
  });
  return root;
}

function dots(intensity        , name        )              {
  const box = el("span", { class: "dots", role: "img", "aria-label": name });
  for (let i = 1; i <= 3; i++) box.append(el("span", { class: i <= intensity ? "dot on" : "dot" }));
  return box;
}

function stageSection(stage           )              {
  const count = stage.flavors.length;
  const list = el("ul", { class: "flavors" });
  for (const f of stage.flavors) list.append(el("li", {}, el("span", {}, f.name), dots(f.intensity, f.intensityName)));
  return el("section", {},
    sectionHead(stage.title, count === 1 ? "1 flavor" : `${count} flavors`),
    count > 0 ? radar(stage) : null,
    count > 0 ? list : null,
    stage.note ? el("p", { class: "note" }, stage.note) : null,
  );
}

export function showNote(main             , v          )       {
  const parts          = [
    el("p", { class: "eyebrow" }, v.sender ? `Tasting note · from ${v.sender}` : "Tasting note"),
    el("h1", {}, v.bottleName),
    v.meta ? el("p", { class: "meta" }, v.meta) : null,
    el("div", { class: "summary" },
      el("span", { class: "data" }, v.date),
      v.rating ? stars(v.rating.halfStars, v.rating.text, v.rating.spoken) : null,
      v.verdict ? el("span", { class: `tag ${v.verdict.kind}` }, v.verdict.name) : null,
    ),
  ];
  for (const s of v.stages) parts.push(stageSection(s));
  if (v.finish || v.finishNote) {
    parts.push(el("section", {}, sectionHead("Finish", v.finish), v.finishNote ? el("p", { class: "note" }, v.finishNote) : null));
  }
  if (v.generalNote) parts.push(el("section", {}, sectionHead("Notes"), el("p", { class: "note" }, v.generalNote)));
  if (v.facts.length > 0) {
    const dl = el("dl", { class: "facts" });
    for (const f of v.facts) {
      // Set through the CSSOM: the page's CSP refuses style attributes.
      const swatch = f.swatch ? el("span", { class: "swatch", "aria-hidden": "true" }) : null;
      if (swatch && f.swatch) swatch.style.backgroundColor = f.swatch;
      dl.append(el("div", {}, el("dt", {}, f.label), el("dd", f.data ? { class: "data" } : {}, swatch, f.value)));
    }
    parts.push(el("section", {}, sectionHead("The bottle"), dl));
  }
  if (v.unknownFlavors > 0) {
    parts.push(el("p", { class: "hint" }, v.unknownFlavors === 1
      ? "1 flavor is from a newer flavor list and isn't shown. The app shows it once it's updated."
      : `${v.unknownFlavors} flavors are from a newer flavor list and aren't shown. The app shows them once it's updated.`));
  }
  parts.push(actions());
  parts.push(el("p", { class: "hint" }, "This note travels inside the link. This page reads it in your browser and sends it nowhere."));
  main.replaceChildren(...parts.filter((p)                     => !!p));
}

/** WV-3: with the app installed, the link itself opens it. The store links go on the home page once the app is live. */
function actions()              {
  return el("div", { class: "actions" },
    button("Open in BourbonSense", "primary", undefined, location.href),
    button("Get BourbonSense", "secondary", undefined, "/"),
  );
}

/** AG-4: nothing from the note is shown, not even the sender, until the visitor confirms their age. */
export function showAgeGate(main             , confirm            , decline            )       {
  main.replaceChildren(
    el("p", { class: "eyebrow" }, "Tasting note"),
    el("h1", {}, "A friend shared a tasting note with you"),
    el("p", {}, "BourbonSense is a whiskey journal for adults 21 and over. Are you 21 or older?"),
    el("div", { class: "actions gate" },
      button("I'm 21 or older", "primary", confirm),
      button("I'm not", "secondary", decline),
    ),
  );
}

export function showMessage(main             , title        , body        , withActions = false)       {
  main.replaceChildren(
    el("p", { class: "eyebrow" }, "Tasting note"),
    el("h1", {}, title),
    el("p", {}, body),
    withActions ? actions() : "",
  );
}
