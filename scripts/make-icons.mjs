// Generates the PWA icons without pulling in an image library.
// Raw RGBA → zlib → PNG. Run with: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

const INK = [11, 21, 18]
const BRASS = [217, 161, 60]
const JADE = [56, 163, 127]
const BONE = [246, 241, 228]

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))))

function pixel(x, y, size) {
  const cx = size / 2
  const cy = size / 2
  const nx = (x - cx) / (size / 2)
  const ny = (y - cy) / (size / 2)
  const r = Math.hypot(nx, ny)
  const ang = Math.atan2(ny, nx)

  // atmospheric background: jungle ink with a jade glow top-left
  let c = mix(INK, [16, 42, 34], 1 - Math.hypot(nx + 0.5, ny + 0.55) * 0.75)
  c = mix(c, [7, 13, 11], (r - 0.55) * 1.4)

  // outer ring
  if (r > 0.80 && r < 0.855) c = mix(c, BRASS, 0.85)
  // tick marks every 30°
  if (r > 0.72 && r < 0.795) {
    const t = ((ang + Math.PI * 2) % (Math.PI / 6)) / (Math.PI / 6)
    if (t < 0.13) c = mix(c, BRASS, 0.6)
  }

  // four-point compass rose: |x|+|y| style star, sharpened
  const k = 0.66
  const star = Math.abs(nx) ** 0.62 + Math.abs(ny) ** 0.62
  if (star < k) {
    // north/south arm brighter than east/west
    const vertical = Math.abs(ny) > Math.abs(nx)
    const base = vertical ? BONE : BRASS
    const edge = (k - star) / k
    c = mix(c, base, 0.35 + edge * 0.75)
    if (ny < 0 && vertical) c = mix(c, BRASS, 0.25)
  }

  // centre bead
  if (r < 0.075) c = mix(c, JADE, 0.9)

  return c
}

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  let p = 0
  for (let y = 0; y < size; y++) {
    raw[p++] = 0 // filter: none
    for (let x = 0; x < size; x++) {
      const [r, g, b] = pixel(x + 0.5, y + 0.5, size)
      raw[p++] = r
      raw[p++] = g
      raw[p++] = b
      raw[p++] = 255
    }
  }

  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body) >>> 0)
    return Buffer.concat([len, body, crc])
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

let TABLE = null
function crc32(buf) {
  if (!TABLE) {
    TABLE = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      TABLE[n] = c
    }
  }
  let c = -1
  for (let i = 0; i < buf.length; i++) c = TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return c ^ -1
}

mkdirSync('public', { recursive: true })
for (const size of [192, 512, 180]) {
  const name = size === 180 ? 'public/apple-touch-icon.png' : `public/icon-${size}.png`
  writeFileSync(name, png(size))
  console.log('wrote', name)
}
