// Share payload decoder for the web viewer (SH-9, AR-7), formats v1 to v4. Mirrors BSShare.ShareCodec.decode
// exactly: same checks, same order, same error codes and fields. Layouts: docs/decisions/0004-share-payload-v1.md,
// 0005-share-payload-v2.md (v1 plus a second bottle presence byte: price in US cents, bottling year) and
// 0006-share-payload-v3.md (v2 plus flag bit 4: a glass color code after the verdict) and 0008-share-payload-v4.md
// (v3 plus flag bit 5, a fill level code, and flag bit 6, days open as a varint, after the color).
// Erasable TypeScript only (no enums, no parameter properties) so Node 24 runs it without a build step.
import { crc32 } from "./crc32.js";

                               
               
                      
                      
                       
                    
                 
                  
                     
               
                                  
                      
            
                        
 

                              
                
                  
                  
                   
 

/** Same shape as the `payload` objects in fixtures/share/vectors.json; absent fields are omitted. */
                                
                        
                          
                    
                    
                     
                       
                                                  
                           
                             
                        
                           
                   
                                                      
                      
                                            
                     
                                                                                                          
                    
                      
 

                            
                                                                               
                                                                     

export class ShareDecodeError extends Error {
           code                ;
           field                    ;

  constructor(code                , field         ) {
    super(field ? `${code} (${field})` : code);
    this.code = code;
    this.field = field;
  }
}

export const FORMAT_VERSION = 4;
const MAX_DAYS_OPEN = 36_500;
const MAX_PRICE_CENTS = 9_999_999;
const MIN_BOTTLING_YEAR = 1900;
const MAX_BOTTLING_YEAR = 2100;
export const MAX_PAYLOAD_BYTES = 32768;
const MAX_SENDER = 40;
const MAX_BOTTLE_TEXT = 200;
const MAX_NOTE = 4000;
const MAX_DESCRIPTORS = 200;
const MAX_CODE = 16383;
const MAX_DAY = 1_000_000;
const MIN_BYTES = 33;
const VARINT_MAX_BYTES = 9;

const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

class Reader {
          offset = 0;
                   bytes            ;

  constructor(bytes            ) {
    this.bytes = bytes;
  }

  get atEnd()          {
    return this.offset === this.bytes.length;
  }

  u8()         {
    if (this.offset >= this.bytes.length) throw new ShareDecodeError("truncated");
    return this.bytes[this.offset++];
  }

  u16()         {
    const lo = this.u8();
    return lo + this.u8() * 256;
  }

  take(count        )             {
    if (count > this.bytes.length - this.offset) throw new ShareDecodeError("truncated");
    const out = this.bytes.subarray(this.offset, this.offset + count);
    this.offset += count;
    return out;
  }

  /** Unsigned LEB128, canonical only. Arithmetic, not bit operators, so values above 2^31 stay exact. */
  varint(field        )         {
    let value = 0;
    let scale = 1;
    for (let i = 0; i < VARINT_MAX_BYTES; i++) {
      const byte = this.u8();
      value += (byte & 0x7f) * scale;
      scale *= 128;
      if ((byte & 0x80) === 0) {
        if (i > 0 && byte === 0) throw new ShareDecodeError("invalidValue", field);
        return value;
      }
    }
    throw new ShareDecodeError("invalidValue", field);
  }

  text(field        , allowEmpty         , max        )         {
    const length = this.varint(field);
    if (length > max || (!allowEmpty && length === 0)) throw new ShareDecodeError("invalidValue", field);
    const bytes = this.take(length);
    try {
      return utf8.decode(bytes);
    } catch {
      throw new ShareDecodeError("invalidUTF8", field);
    }
  }

  descriptors(field        )                     {
    const count = this.varint(field);
    if (count > MAX_DESCRIPTORS) throw new ShareDecodeError("invalidValue", field);
    const list                     = [];
    let previous = 0;
    for (let i = 0; i < count; i++) {
      const packed = this.varint(field);
      const code = Math.floor(packed / 4);
      const intensity = packed % 4;
      if (intensity < 1 || code < 1 || code > MAX_CODE || code <= previous) throw new ShareDecodeError("invalidValue", field);
      previous = code;
      list.push([code, intensity]);
    }
    return list;
  }
}

function uuidString(b            )         {
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function decodePayload(bytes            )                {
  if (bytes.length < 3) throw new ShareDecodeError("truncated");
  if (bytes[0] !== 0x42 || bytes[1] !== 0x53) throw new ShareDecodeError("badMagic");
  const version = bytes[2];
  if (version > FORMAT_VERSION) throw new ShareDecodeError("newerFormat");
  if (version < 1) throw new ShareDecodeError("unsupportedFormat");
  if (bytes.length > MAX_PAYLOAD_BYTES) throw new ShareDecodeError("tooLarge");
  if (bytes.length < MIN_BYTES) throw new ShareDecodeError("truncated");

  const body = bytes.subarray(0, bytes.length - 4);
  const n = bytes.length;
  const stored = (bytes[n - 4] + bytes[n - 3] * 2 ** 8 + bytes[n - 2] * 2 ** 16 + bytes[n - 1] * 2 ** 24) >>> 0;
  if (crc32(body) !== stored) throw new ShareDecodeError("badChecksum");

  const r = new Reader(body);
  r.take(3);
  const taxonomyVersion = `${r.u8()}.${r.u8()}`;
  const flags = r.u8();
  // Bits 0-3 since v1; bit 4 (glass color) since v3; bits 5 (fill level) and 6 (days open) since v4. Bit 7 is reserved.
  const allowedFlags = version >= 4 ? 0x7f : version >= 3 ? 0x1f : 0x0f;
  if ((flags & ~allowedFlags) !== 0) throw new ShareDecodeError("invalidValue", "flags");
  const tastingId = uuidString(r.take(16));
  const tastedDay = r.varint("tastedDay");
  if (tastedDay > MAX_DAY) throw new ShareDecodeError("invalidValue", "tastedDay");
  const senderName = r.text("senderName", true, MAX_SENDER);

  const bottle               = { name: r.text("bottle.name", false, MAX_BOTTLE_TEXT) };
  const presence = r.u8();
  if (presence & 0x01) bottle.distillery = r.text("bottle.distillery", false, MAX_BOTTLE_TEXT);
  if (presence & 0x02) bottle.expression = r.text("bottle.expression", false, MAX_BOTTLE_TEXT);
  if (presence & 0x04) {
    const proof = r.u16();
    if (proof > 2000) throw new ShareDecodeError("invalidValue", "bottle.proof");
    bottle.proofTenths = proof;
  }
  if (presence & 0x08) {
    const age = r.u8();
    if (age > 100) throw new ShareDecodeError("invalidValue", "bottle.age");
    bottle.ageYears = age;
  }
  if (presence & 0x10) bottle.batch = r.text("bottle.batch", false, MAX_BOTTLE_TEXT);
  if (presence & 0x20) bottle.barrel = r.text("bottle.barrel", false, MAX_BOTTLE_TEXT);
  if (presence & 0x40) bottle.pickLabel = r.text("bottle.pickLabel", false, MAX_BOTTLE_TEXT);
  if (presence & 0x80) {
    const digits = r.u8();
    const value = r.varint("bottle.upc");
    if (digits < 6 || digits > 14 || value >= 10 ** digits) throw new ShareDecodeError("invalidValue", "bottle.upc");
    bottle.upc = String(value).padStart(digits, "0");
  }
  if (version >= 2) {
    const presence2 = r.u8();
    if ((presence2 & ~0x03) !== 0) throw new ShareDecodeError("invalidValue", "bottle.presence2");
    if (presence2 & 0x01) {
      const price = r.varint("bottle.price");
      if (price > MAX_PRICE_CENTS) throw new ShareDecodeError("invalidValue", "bottle.price");
      bottle.priceCents = price;
    }
    if (presence2 & 0x02) {
      const year = r.u16();
      if (year < MIN_BOTTLING_YEAR || year > MAX_BOTTLING_YEAR) throw new ShareDecodeError("invalidValue", "bottle.bottlingYear");
      bottle.bottlingYear = year;
    }
  }

  const nose = r.descriptors("nose");
  const palate = r.descriptors("palate");
  const result                = { formatVersion: version, taxonomyVersion, tastingId, tastedDay, senderName, bottle, nose, palate };

  if (flags & 0x04) {
    const finish = r.u8();
    if (finish < 1 || finish > 3) throw new ShareDecodeError("invalidValue", "finish");
    result.finishLength = finish;
  }
  if (flags & 0x01) {
    const rating = r.u8();
    if (rating > 10) throw new ShareDecodeError("invalidValue", "rating");
    result.ratingHalfStars = rating;
  }
  if (flags & 0x02) {
    const verdict = r.u8();
    if (verdict < 1 || verdict > 4) throw new ShareDecodeError("invalidValue", "verdict");
    result.verdict = verdict;
  }
  if (flags & 0x10) {
    const color = r.u8();
    if (color < 1 || color > 12) throw new ShareDecodeError("invalidValue", "glassColor");
    result.glassColor = color;
  }
  if (flags & 0x20) {
    const fill = r.u8();
    if (fill < 1 || fill > 5) throw new ShareDecodeError("invalidValue", "fillLevel");
    result.fillLevel = fill;
  }
  if (flags & 0x40) {
    const days = r.varint("daysOpen");
    if (days < 1 || days > MAX_DAYS_OPEN) throw new ShareDecodeError("invalidValue", "daysOpen");
    result.daysOpen = days;
  }
  if (flags & 0x08) {
    const bits = r.u8();
    if (bits === 0 || (bits & ~0x0f) !== 0) throw new ShareDecodeError("invalidValue", "notes");
    const notes              = {};
    if (bits & 0x01) notes.nose = r.text("notes", false, MAX_NOTE);
    if (bits & 0x02) notes.palate = r.text("notes", false, MAX_NOTE);
    if (bits & 0x04) notes.finish = r.text("notes", false, MAX_NOTE);
    if (bits & 0x08) notes.general = r.text("notes", false, MAX_NOTE);
    result.notes = notes;
  }
  if (!r.atEnd) throw new ShareDecodeError("trailingBytes");
  return result;
}
