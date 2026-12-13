// Model A category scores for the radar (PRD §6, SV-1), the same arithmetic as BSSignature.SignatureEngine:
// per category, the sum of intensities over 3 × saturation, capped at 1, rounded to 4 places. Pure (AR-2).
// Tested against fixtures/signature/expected.json.
                                                          

/** SignatureParameters.provisional.saturation (G2). */
export const SATURATION = 3;

export function round4(value        )         {
  return Math.round(value * 10_000) / 10_000;
}

                              
                   
                                                                                             
                  
 

/** `pairs` are [code, intensity 1–3]. A repeated code keeps its highest intensity. */
export function categoryScores(index             , stage         , pairs                    )              {
  const best = new Map                ();
  let unknown = 0;
  for (const [code, intensity] of pairs) {
    const info = index.byCode.get(code);
    if (!info || info.stage !== stage) {
      unknown++;
      continue;
    }
    best.set(code, Math.max(best.get(code) ?? 0, intensity));
  }
  const sums = index.categories[stage].map(() => 0);
  // Fixed order (by code) so the floating-point sums match the Swift engine's.
  for (const code of [...best.keys()].sort((a, b) => a - b)) {
    sums[index.byCode.get(code) .categoryIndex] += best.get(code) ;
  }
  const full = 3 * SATURATION;
  return { scores: sums.map((s) => round4(Math.min(1, s / full))), unknown };
}

/** A 0...1 category value on the 0–5 scale, one decimal ("3.5"), as SignatureText.score. */
export function scoreText(value        )         {
  const tenths = Math.round(Math.min(Math.max(value, 0), 1) * 50);
  return `${Math.floor(tenths / 10)}.${tenths % 10}`;
}
