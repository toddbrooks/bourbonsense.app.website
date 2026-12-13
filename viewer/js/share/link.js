// Share link fragments (PRD §10.2, WV-1), the same two forms BSShare.ShareLink reads (decision 0011):
//   form 2, "~" + base64url(scrambled payload): what the app sends from build 0.9.0 (27)
//   form 1, base64url(payload): earlier builds
// The scramble only keeps Apple's link detector from cutting links whose payload holds long English notes.
import { decodeBase64URL, Base64URLError } from "./base64url.js";

export const FORM_TWO_MARKER = "~";

/** XOR with the low byte of a xorshift32 keystream seeded with 0x9E3779B9; its own inverse
 *  (fixtures/share/links-v2.json). */
export function scrambled(bytes            )             {
  let state = 0x9e3779b9;
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    state = (state ^ (state << 13)) >>> 0;
    state = (state ^ (state >>> 17)) >>> 0;
    state = (state ^ (state << 5)) >>> 0;
    out[i] = bytes[i] ^ (state & 0xff);
  }
  return out;
}

/** The payload bytes of a link's fragment (without the "#"), either form. */
export function payloadFromFragment(fragment        )             {
  if (!fragment.startsWith(FORM_TWO_MARKER)) return decodeBase64URL(fragment);
  const body = fragment.slice(FORM_TWO_MARKER.length);
  if (!body) throw new Base64URLError("empty link");
  return scrambled(decodeBase64URL(body));
}
