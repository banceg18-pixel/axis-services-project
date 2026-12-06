// Reads the intrinsic size of an image from its header bytes — no dependency,
// no decoding. Supports the formats the crawl produced: JPEG, PNG, GIF, WebP
// (lossy, lossless and extended) and AVIF; SVG is reported as vector.
import { openSync, readSync, closeSync, statSync } from "node:fs";

function head(file, bytes = 65536) {
  const size = statSync(file).size;
  const length = Math.min(bytes, size);
  const buffer = Buffer.alloc(length);
  const fd = openSync(file, "r");
  try {
    readSync(fd, buffer, 0, length, 0);
  } finally {
    closeSync(fd);
  }
  return buffer;
}

function jpegSize(buffer) {
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = buffer[offset + 1];
    // SOF0..SOF15, excluding DHT (c4), JPG (c8) and DAC (cc).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
    }
    const length = buffer.readUInt16BE(offset + 2);
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}

function webpSize(buffer) {
  const type = buffer.slice(12, 16).toString("latin1");
  if (type === "VP8X") {
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }
  if (type === "VP8 ") {
    const start = buffer.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
    if (start > 0) {
      return {
        width: buffer.readUInt16LE(start + 3) & 0x3fff,
        height: buffer.readUInt16LE(start + 5) & 0x3fff,
      };
    }
    return null;
  }
  if (type === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

/** AVIF/HEIF: the ispe box carries the intrinsic size. */
function avifSize(buffer) {
  const index = buffer.indexOf(Buffer.from("ispe", "latin1"));
  if (index < 0 || index + 12 > buffer.length) return null;
  return { width: buffer.readUInt32BE(index + 4), height: buffer.readUInt32BE(index + 8) };
}

export function imageSize(file) {
  let buffer;
  try {
    buffer = head(file);
  } catch {
    return null;
  }
  if (buffer.length < 16) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8) return jpegSize(buffer);
  if (buffer.slice(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer.slice(0, 3).toString("latin1") === "GIF") {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
  }
  if (
    buffer.slice(0, 4).toString("latin1") === "RIFF" &&
    buffer.slice(8, 12).toString("latin1") === "WEBP"
  ) {
    return webpSize(buffer);
  }
  if (buffer.slice(4, 8).toString("latin1") === "ftyp") return avifSize(buffer);
  if (buffer.slice(0, 5).toString("latin1").trim().startsWith("<")) {
    return { width: Infinity, height: Infinity, vector: true };
  }
  return null;
}
