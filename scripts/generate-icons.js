const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Standard CRC32 table
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(4 + 4 + len + 4);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function generatePng(size, outPath) {
  const width = size;
  const height = size;

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // 8-bit
  ihdr.writeUInt8(6, 9); // RGBA
  ihdr.writeUInt8(0, 10); // Deflate
  ihdr.writeUInt8(0, 11); // Filter
  ihdr.writeUInt8(0, 12); // No interlace

  // Raw image data: height scanlines, each starting with filter byte 0
  const rowSize = 1 + width * 4;
  const raw = Buffer.alloc(rowSize * height);

  const radius = size * 0.46;
  const centerX = size / 2;
  const centerY = size / 2;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    raw[rowOffset] = 0; // Filter byte: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        // VS Code Blue base: #007acc (0, 122, 204)
        // Add subtle radial gradient
        const t = dist / radius;
        const r = Math.round(0 * (1 - t) + 10 * t);
        const g = Math.round(135 * (1 - t) + 110 * t);
        const b = Math.round(235 * (1 - t) + 190 * t);

        // Simple editor bracket highlight in white
        // Check if inside `<` or `>` or `/`
        const normX = (x / size);
        const normY = (y / size);

        let isGlyph = false;
        // Check bracket / code icon
        // Slash: normY roughly equals 1 - normX, within thickness
        if (Math.abs((normX + normY) - 1.0) < (size < 32 ? 0.12 : 0.07) && normY > 0.28 && normY < 0.72) {
          isGlyph = true;
        }
        // Left <
        if (normX < 0.44 && normX > 0.22) {
          const dY = Math.abs(normY - 0.5);
          if (Math.abs((0.44 - normX) * 0.9 - dY) < (size < 32 ? 0.12 : 0.07) && dY < 0.24) {
            isGlyph = true;
          }
        }
        // Right >
        if (normX > 0.56 && normX < 0.78) {
          const dY = Math.abs(normY - 0.5);
          if (Math.abs((normX - 0.56) * 0.9 - dY) < (size < 32 ? 0.12 : 0.07) && dY < 0.24) {
            isGlyph = true;
          }
        }

        if (isGlyph) {
          raw[pxOffset] = 255;
          raw[pxOffset + 1] = 255;
          raw[pxOffset + 2] = 255;
          raw[pxOffset + 3] = 255;
        } else {
          // Antialiased edge
          let alpha = 255;
          if (dist > radius - 1) {
            alpha = Math.round(255 * (radius - dist));
            if (alpha < 0) alpha = 0;
          }
          raw[pxOffset] = r;
          raw[pxOffset + 1] = g;
          raw[pxOffset + 2] = b;
          raw[pxOffset + 3] = alpha;
        }
      } else {
        // Transparent
        raw[pxOffset] = 0;
        raw[pxOffset + 1] = 0;
        raw[pxOffset + 2] = 0;
        raw[pxOffset + 3] = 0;
      }
    }
  }

  const compressed = zlib.deflateSync(raw);

  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrChunk = createChunk('IHDR', ihdr);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  const png = Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${outPath} (${size}x${size}, ${png.length} bytes)`);
}

generatePng(16, path.join(__dirname, '..', 'assets', 'icon-16.png'));
generatePng(48, path.join(__dirname, '..', 'assets', 'icon-48.png'));
generatePng(128, path.join(__dirname, '..', 'assets', 'icon-128.png'));
