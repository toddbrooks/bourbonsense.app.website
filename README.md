# BourbonSense website

The public landing page and user guide for BourbonSense, a private tasting journal for bourbon (iPhone and Android).

- `index.html`: landing page, the "record card" design (features, compare, privacy, FAQ)
- `guide.html`: how to use the app; `privacy.html`: the privacy policy; `terms.html`: the Terms of Use (source: the app repo's `docs/legal/terms-of-use.md`) (keep it matching the shipped app and the app repo's `docs/store/privacy-labels.md`); `support.html`: the support page (the App Store Support URL; contact, Plus, backups, sharing; keep its steps matching the app); `404.html`: the not-found page (links are absolute, since GitHub Pages serves it at any path)
- `home.css`: the site's styles, tokens, header and footer, light and dark; `guide.css` adds the guide and 404 layouts
- `home.js`: the landing page's example cards, step picker and overlay. Without it the page still reads in full.
- `theme.js`: the sun/moon button on every page. Light and dark follow the device; the button overrides it, and that choice is kept in this browser (`localStorage`, key `bs-theme`)
- `images/`: screenshots from the app (light and dark), icons and `social.png` (the 1200 × 630 link preview)
- `fonts/`: Stick No Bills, Courier Prime and Libre Franklin, under the SIL Open Font License, served from this site

At launch: set `data-launched="true"` on the landing page's `<html>` and put the App Store and Google Play URLs in its store links (hero and closing card). That swaps the beta lines and buttons for the store buttons.

Static files, no build step and no third-party requests (no analytics, no cookies, no web fonts from elsewhere). Published with GitHub Pages from `main`.

- `n.html` and `viewer/`: the shared-note viewer (BourbonSense F-11; a file, not an `n/` folder, so `/n` is served with no redirect that could drop the note after `#`) and `.well-known/`: the app-link files. **Generated** from the app repo's `web/` by its `scripts/web/build-site.sh`; edit them there and copy them in again, never by hand here. `.nojekyll` lets Pages serve the `.well-known` folder.
