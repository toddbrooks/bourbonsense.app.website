// F-11 entry point: read the note from the #fragment (WV-1), ask for the age (AG-4), then show it (WV-2).
// No storage, cookies or requests (WV-4): the answer to the age question lasts for this page view only.
import { decodePayload, ShareDecodeError } from "../share/decode.js";
import { payloadFromFragment } from "../share/link.js";
import { indexTaxonomy,                  } from "./taxonomy.js";
import { noteView, errorText } from "./model.js";
import { showAgeGate, showMessage, showNote } from "./page.js";
import { taxonomy } from "./taxonomy-data.js";

function start()       {
  const main = document.getElementById("app");
  if (!main) return;
  document.documentElement.setAttribute("data-viewer", "started"); // boot.js reports a viewer that never got here.
  const fragment = location.hash.slice(1);
  if (!fragment) return; // The static page already explains what a share link is.

  let bytes            ;
  try {
    bytes = payloadFromFragment(fragment);
  } catch {
    const e = errorText("invalid");
    showMessage(main, e.title, e.body);
    return;
  }

  showAgeGate(main, () => {
    try {
      const tasting = decodePayload(bytes);
      const view = noteView(tasting, indexTaxonomy(taxonomy               ));
      document.title = `${view.bottleName} · BourbonSense`;
      showNote(main, view);
      window.scrollTo(0, 0);
    } catch (error) {
      const e = errorText(error instanceof ShareDecodeError ? error.code : "invalid");
      showMessage(main, e.title, e.body, error instanceof ShareDecodeError && error.code === "newerFormat");
    }
  }, () => {
    // Drop the note from the address bar too.
    history.replaceState(null, "", location.pathname);
    showMessage(main, "Sorry, this note is for adults", "BourbonSense and the notes people share with it are for adults 21 and over.");
  });
}

window.addEventListener("hashchange", () => location.reload());
start();
