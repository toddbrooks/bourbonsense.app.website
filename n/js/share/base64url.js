// base64url without padding (RFC 4648 §5), strict like BSShare.Base64URL: no padding, URL alphabet only,
// spare bits must be zero. Share links carry the payload in the URL fragment (WV-1).
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const VALUES = new Map                ([...ALPHABET].map((c, i) => [c, i]));

export class Base64URLError extends Error {}

export function decodeBase64URL(text        )             {
  if (text.length % 4 === 1) throw new Base64URLError("invalid length");
  const out           = [];
  for (let i = 0; i < text.length; i += 4) {
    const chunk = Math.min(4, text.length - i);
    let n = 0;
    for (let k = 0; k < 4; k++) {
      let v = 0;
      if (k < chunk) {
        const found = VALUES.get(text[i + k]);
        if (found === undefined) throw new Base64URLError("invalid character");
        v = found;
      }
      n = n * 64 + v;
    }
    const produced = chunk - 1;
    const spare = produced === 1 ? n % 0x10000 : produced === 2 ? n % 0x100 : 0;
    if (spare !== 0) throw new Base64URLError("non-zero spare bits");
    for (let k = 0; k < produced; k++) out.push(Math.floor(n / 2 ** (16 - 8 * k)) % 256);
  }
  return Uint8Array.from(out);
}
