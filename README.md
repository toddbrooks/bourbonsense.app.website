# BourbonSense website

The public landing page and user guide for BourbonSense, a private tasting journal for bourbon (iPhone and Android).

- `index.html`: landing page, the "record card" design (features, compare, privacy, FAQ)
- `home.css`, `home.js`: the landing page's styles and script. Light and dark follow the device; the sun/moon button overrides it, and that choice is kept in this browser (`localStorage`, key `bs-theme`). Without the script the page still reads in full.
- `guide.html`, `404.html`: how to use the app, and the not-found page
- `styles.css`: the app's F1 design (IBM Plex, bottle green), light and dark, used by the guide and the 404 page
- `images/`: screenshots from the app (light and dark) and icons
- `fonts/`: Stick No Bills, Courier Prime and Libre Franklin for the landing page; IBM Plex Sans and Mono for the guide. All under the SIL Open Font License, served from this site

At launch: set `data-launched="true"` on the landing page's `<html>` and put the App Store and Google Play URLs in its store links (hero and closing card). That swaps the beta lines and buttons for the store buttons.

Static files, no build step and no third-party requests (no analytics, no cookies, no web fonts from elsewhere). Published with GitHub Pages from `main`.

Later (BourbonSense M2.4) this site also serves `bourbonsense.app`: the shared-note viewer at `/n` and the app-link files in `/.well-known/`.
