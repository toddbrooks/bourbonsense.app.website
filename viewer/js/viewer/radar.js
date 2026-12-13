// Radar layout for the viewer (PRD §8.3, SV-1), the same geometry as the app's RadarGeometry: axis 0 points up,
// axes run clockwise, values are clamped to 0...1, rings at 1 to 5 on the 0–5 scale. Pure; the page turns it into SVG.

                        
            
            
 

export function angle(index        , count        )         {
  return (index / count) * 2 * Math.PI - Math.PI / 2;
}

export function point(index        , count        , value        , center       , radius        )        {
  const a = angle(index, count);
  const v = Math.min(Math.max(value, 0), 1);
  return { x: center.x + radius * v * Math.cos(a), y: center.y + radius * v * Math.sin(a) };
}

/** SVG `points` for a polygon through `values`. Two decimals keep the markup small. */
export function polygonPoints(values          , center       , radius        )         {
  return values
    .map((v, i) => point(i, values.length, v, center, radius))
    .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
}

export const RING_LEVELS = [0.2, 0.4, 0.6, 0.8, 1];

                                 
            
            
                                                                                                                      
                                     
                               
                                          
 

/** A label `gap` outside the outer ring, anchored on the side that faces the ring. */
export function labelPlacement(index        , count        , center       , radius        , gap        )                 {
  const a = angle(index, count);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const r = radius + gap;
  const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
  const baseline = sin < -0.3 ? "auto" : sin > 0.3 ? "hanging" : "middle";
  return { x: center.x + r * cos, y: center.y + r * sin, anchor, baseline };
}
