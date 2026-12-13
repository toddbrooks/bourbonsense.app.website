// The flavor taxonomy as the viewer needs it (TX-8): names and categories by numeric code, per stage.
// The site ships the same content/flavor-taxonomy.json the app does, version-pinned (built into taxonomy-data.js).

                                        

                   
             
               
               
                       
 

                              
                          
                                                                
 

                                 
               
               
                 
                        
 

                              
                  
                                                            
                                        
                                      
 

/** Same walk as the Swift SignatureEngine: leaves (no children) are descriptors; groups only pass their category on. */
export function indexTaxonomy(raw             )              {
  const categories                            = { nose: [], palate: [] };
  const byCode = new Map                        ();
  for (const stage of raw.stages) {
    if (stage.id !== "nose" && stage.id !== "palate") continue;
    const id          = stage.id;
    stage.categories.forEach((category, categoryIndex) => {
      categories[id].push(category.name);
      const walk = (node         )       => {
        if (!node.children || node.children.length === 0) {
          byCode.set(node.code, { code: node.code, name: node.name, stage: id, categoryIndex });
        } else {
          node.children.forEach(walk);
        }
      };
      (category.children ?? []).forEach(walk);
    });
  }
  return { version: raw.taxonomyVersion, categories, byCode };
}

/** The radar's short axis label, as in the app (SignatureText.axisName): "Nut & roast" → "Nut". */
export function axisName(name        )         {
  return name.split(" &")[0];
}
