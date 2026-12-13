// What the viewer shows for a decoded note (WV-2), as plain strings and numbers: pure, so it's tested in Node and
// the page only lays it out. Wording follows the app's tasting detail.
                                                        
import { axisName,                                } from "./taxonomy.js";
import { categoryScores, scoreText } from "./signature.js";

export const VERDICTS                                                                            = {
  1: { name: "Pass", kind: "pass" },
  2: { name: "Try", kind: "try" },
  3: { name: "Buy", kind: "buy" },
  4: { name: "Bunker", kind: "bunker" },
};
export const FINISH = ["", "Short", "Medium", "Long"];
export const INTENSITY = ["", "Hint", "Clear", "Dominant"];
export const FILL = ["", "Full", "Shoulder", "Half", "Low", "Last pour"];
/** CA-9 names and swatches (BSModel.GlassColor, Palette.glass); the same in both themes. */
export const GLASS                                  = [
  { name: "", hex: "" },
  { name: "Pale straw", hex: "#E7D08A" },
  { name: "Straw", hex: "#E4C76B" },
  { name: "Pale gold", hex: "#DDB24A" },
  { name: "Gold", hex: "#D19B2E" },
  { name: "Old gold", hex: "#C2852A" },
  { name: "Amber", hex: "#AE6E21" },
  { name: "Deep amber", hex: "#985A1C" },
  { name: "Copper", hex: "#8B4A1E" },
  { name: "Russet", hex: "#77391A" },
  { name: "Chestnut", hex: "#613018" },
  { name: "Mahogany", hex: "#4B2414" },
  { name: "Dark mahogany", hex: "#36190E" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** tastedDay is days since 1970-01-01 in the taster's own calendar (decision 0004), so it's read as a UTC date. */
export function dayText(day        )         {
  const d = new Date(day * 86_400_000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** 900 → "90", 1238 → "123.8". */
export function proofText(tenths        )         {
  return tenths % 10 === 0 ? String(tenths / 10) : (tenths / 10).toFixed(1);
}

export function priceText(cents        )         {
  const dollars = Math.floor(cents / 100).toLocaleString("en-US");
  return `$${dollars}.${String(cents % 100).padStart(2, "0")}`;
}

export function yearsText(years        )         {
  return years === 1 ? "1 year" : `${years} years`;
}

/** 9 → "4.5"; the stars themselves are drawn by the page. */
export function ratingText(halfStars        )         {
  return halfStars % 2 === 0 ? `${halfStars / 2}.0` : `${(halfStars - 1) / 2}.5`;
}

export function spokenRating(halfStars        )         {
  const whole = Math.floor(halfStars / 2);
  const half = halfStars % 2 === 1;
  if (whole === 0 && half) return "Half a star";
  const stars = whole === 1 && !half ? "1 star" : `${whole}${half ? " and a half" : ""} stars`;
  return stars;
}

                       
                
                
                                                                                
                
                  
 

                            
               
                    
                        
 

                            
              
                
                 
                   
                                                                 
                 
                       
                
 

                           
                 
                     
               
               
                                                               
                                           
                      
                  
                      
                       
                
                                                                                    
                         
 

export function noteView(t               , index             )           {
  const b = t.bottle;
  const meta = [
    b.distillery,
    b.expression,
    b.proofTenths !== undefined ? `${proofText(b.proofTenths)} proof` : undefined,
    b.ageYears !== undefined && b.ageYears > 0 ? yearsText(b.ageYears) : undefined,
  ].filter((s)              => !!s).join(" · ");

  let unknownFlavors = 0;
  const stages              = [];
  for (const id of ["nose", "palate"]         ) {
    const pairs = id === "nose" ? t.nose : t.palate;
    const { scores, unknown } = categoryScores(index, id, pairs);
    unknownFlavors += unknown;
    const title = id === "nose" ? "Nose" : "Palate";
    const names = index.categories[id];
    const flavors = pairs
      .map(([code, intensity]) => ({ info: index.byCode.get(code), code, intensity }))
      .filter((f) => f.info && f.info.stage === id)
      .sort((x, y) => y.intensity - x.intensity || x.code - y.code)
      .map((f) => ({ name: f.info .name, intensity: f.intensity, intensityName: INTENSITY[f.intensity] }));
    const note = id === "nose" ? t.notes?.nose : t.notes?.palate;
    if (flavors.length === 0 && !note) continue;
    stages.push({
      id, title, flavors, note, scores,
      axes: names.map(axisName),
      spoken: `${title} signature. ` + names.map((n, i) => `${n} ${scoreText(scores[i])} of 5`).join(", "),
    });
  }

  const facts         = [];
  const add = (label        , value                    , data         , swatch         )       => {
    if (value) facts.push(swatch ? { label, value, data, swatch } : { label, value, data });
  };
  add("Proof", b.proofTenths !== undefined ? proofText(b.proofTenths) : undefined, true);
  add("Age", b.ageYears !== undefined && b.ageYears > 0 ? yearsText(b.ageYears) : undefined, true);
  add("Batch", b.batch, false);
  add("Barrel", b.barrel, false);
  add("Store pick", b.pickLabel, false);
  add("Bottled", b.bottlingYear !== undefined ? String(b.bottlingYear) : undefined, true);
  add("Price", b.priceCents !== undefined ? priceText(b.priceCents) : undefined, true);
  if (t.glassColor) add("In the glass", GLASS[t.glassColor].name, false, GLASS[t.glassColor].hex);
  if (t.fillLevel) add("Fill", FILL[t.fillLevel], false);
  if (t.daysOpen) add("Days open", String(t.daysOpen), true);
  add("Barcode", b.upc, true);

  const view           = {
    sender: t.senderName.trim(),
    bottleName: b.name,
    meta,
    date: dayText(t.tastedDay),
    stages,
    facts,
    unknownFlavors,
  };
  if (t.ratingHalfStars !== undefined && t.ratingHalfStars > 0) {
    view.rating = { text: ratingText(t.ratingHalfStars), spoken: spokenRating(t.ratingHalfStars), halfStars: t.ratingHalfStars };
  }
  if (t.verdict) view.verdict = VERDICTS[t.verdict];
  if (t.finishLength) view.finish = FINISH[t.finishLength];
  if (t.notes?.finish) view.finishNote = t.notes.finish;
  if (t.notes?.general) view.generalNote = t.notes.general;
  return view;
}

/** Plain words for a link that doesn't decode (SH-9 error codes). */
export function errorText(code        )                                  {
  if (code === "newerFormat") {
    return {
      title: "This note needs a newer BourbonSense",
      body: "Your friend's app is newer than this page. Open the link on a phone with the latest BourbonSense.",
    };
  }
  return {
    title: "This link is incomplete",
    body: "Part of the note is missing, often because the link was cut off when it was copied. Ask your friend to send it again.",
  };
}
