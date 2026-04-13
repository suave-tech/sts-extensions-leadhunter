#!/usr/bin/env node
// Generates minimal PNG icons for the extension — no external dependencies.
// Produces a green circle with a white checkmark at 16, 32, 48, and 128px.
// Run: node scripts/generate-icons.js

import { createWriteStream, mkdirSync } from 'fs'
import { deflateSync }                  from 'zlib'
import { join, dirname }                from 'path'
import { fileURLToPath }                from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR   = join(__dirname, '../public/icons')
mkdirSync(OUT_DIR, { recursive: true })

// ── PNG encoder (pure Node, no deps) ────────────────────────────────────────

function u32(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}

function chunk(type, data) {
  const typeB = Buffer.from(type, 'ascii')
  const body  = Buffer.concat([typeB, data])
  const crc   = crc32(body)
  return Buffer.concat([u32(data.length), body, u32(crc)])
}

// CRC32 table
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    t[i] = c
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function encodePng(width, height, pixels) {
  // pixels: Uint8Array of RGBA, row-major
  const PNG_SIG = Buffer.from([137,80,78,71,13,10,26,10])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width,  0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8]  = 8   // bit depth
  ihdr[9]  = 6   // RGBA
  ihdr[10] = 0   // compression
  ihdr[11] = 0   // filter
  ihdr[12] = 0   // interlace

  // Build raw image data with filter byte 0 (None) per row
  const raw = Buffer.alloc((1 + width * 4) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0 // filter
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4
      const dst = y * (1 + width * 4) + 1 + x * 4
      raw[dst]   = pixels[src]
      raw[dst+1] = pixels[src+1]
      raw[dst+2] = pixels[src+2]
      raw[dst+3] = pixels[src+3]
    }
  }

  return Buffer.concat([
    PNG_SIG,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ── Icon drawing ─────────────────────────────────────────────────────────────

function drawIcon(size) {
  const pixels = new Uint8Array(size * size * 4) // RGBA, starts transparent

  const cx = size / 2
  const cy = size / 2
  const r  = size / 2 - 0.5

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - cx
      const dy = y + 0.5 - cy
      const d  = Math.sqrt(dx*dx + dy*dy)

      const idx = (y * size + x) * 4

      if (d <= r) {
        // Green circle background
        pixels[idx]   = 34   // R
        pixels[idx+1] = 197  // G
        pixels[idx+2] = 94   // B
        pixels[idx+3] = 255  // A
      }

      // Draw white checkmark as thick line segments
      // Scaled to icon size
      const s  = size / 16
      const x0 = x + 0.5, y0 = y + 0.5

      // Checkmark: left leg (3.5,8) → (6.5,11), right leg (6.5,11) → (12,5.5) (in 16px space)
      function distToSegment(px, py, ax, ay, bx, by) {
        const abx = bx-ax, aby = by-ay
        const t = Math.max(0, Math.min(1, ((px-ax)*abx + (py-ay)*aby) / (abx*abx + aby*aby)))
        const qx = ax + t*abx - px, qy = ay + t*aby - py
        return Math.sqrt(qx*qx + qy*qy)
      }

      const nx = x0/s, ny = y0/s
      const d1 = distToSegment(nx, ny, 3.5, 8,   6.5, 11)
      const d2 = distToSegment(nx, ny, 6.5, 11, 12.5, 5.5)
      const thickness = size <= 16 ? 1.2 : size <= 32 ? 1.4 : 1.6

      if ((d1 < thickness || d2 < thickness) && d <= r) {
        pixels[idx]   = 255
        pixels[idx+1] = 255
        pixels[idx+2] = 255
        pixels[idx+3] = 255
      }
    }
  }

  return pixels
}

// ── Generate all sizes ───────────────────────────────────────────────────────

for (const size of [16, 32, 48, 128]) {
  const pixels = drawIcon(size)
  const png    = encodePng(size, size, pixels)
  const path   = join(OUT_DIR, `icon${size}.png`)

  const stream = createWriteStream(path)
  stream.write(png)
  stream.end()
  console.log(`✓ ${path}  (${png.length} bytes)`)
}
