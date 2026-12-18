import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

// Build IEEE 802.3 CRC32 lookup table for valid PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

const makeChunk = (type, data) => {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);

  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
};

/**
 * Render an obsidian (#0B0F19) + electric indigo (#6366F1) CampusOS PNG icon.
 */
const createCampusIconPng = (size) => {
  const raw = Buffer.alloc(size * (1 + size * 3));

  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (1 + size * 3);
    raw[rowStart] = 0; // PNG filter type 0

    const ny = y / size;
    for (let x = 0; x < size; x += 1) {
      const nx = x / size;
      const px = rowStart + 1 + x * 3;

      // Default obsidian background (#0B0F19)
      let r = 11;
      let g = 15;
      let b = 25;

      // Rounded inner card region
      const inBox = nx >= 0.14 && nx <= 0.86 && ny >= 0.14 && ny <= 0.86;
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      const dist = Math.hypot(dx, dy);

      if (inBox) {
        r = 23;
        g = 31;
        b = 48;
      }

      // Electric indigo "C" emblem (#6366F1)
      const inRing = dist >= 0.17 && dist <= 0.27;
      const inOpening = nx > 0.5 && Math.abs(dy) < 0.11;
      if (inRing && !inOpening) {
        r = 99;
        g = 102;
        b = 241;
      }

      // Gold amber Aura spark dot (#F59E0B)
      if (dist <= 0.075) {
        r = 245;
        g = 158;
        b = 11;
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw);

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
};

fs.mkdirSync(publicDir, { recursive: true });

for (const size of [192, 512]) {
  const target = path.join(publicDir, `pwa-${size}x${size}.png`);
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, createCampusIconPng(size));
    console.log(`Generated ${path.relative(process.cwd(), target)}`);
  }
}
