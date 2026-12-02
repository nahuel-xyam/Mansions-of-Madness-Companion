// Builds every app icon from public/art/brand-cthulhu-svgrepo-com.svg:
// white glyph on black. Writes public/favicon.svg and the PNG sources in
// resources/ that `pnpm icons` turns into PWA and Android icons/splash.
//
// Usage: node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const SRC = 'public/art/brand-cthulhu-svgrepo-com.svg' // viewBox 0 0 14 14, single path
const d = readFileSync(SRC, 'utf8').match(/<path d="([^"]+)"/)[1]

/** scale = how much of the 14×14 box the glyph fills (rest is padding) */
function svg({ background = true, scale = 0.78, radius = 0 } = {}) {
  const off = (7 * (1 - scale)).toFixed(3)
  const rect = background ? `<rect width="14" height="14" rx="${radius}" fill="#000"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14">${rect}<g transform="translate(${off} ${off}) scale(${scale})"><path fill="#fff" d="${d}"/></g></svg>\n`
}

const png = (s, size) => sharp(Buffer.from(s), { density: 1200 }).resize(size, size).png()

writeFileSync('public/favicon.svg', svg({ radius: 2.6 }))

// Legacy square icon (also used by the PWA generator through favicon.svg)
await png(svg({ scale: 0.74 }), 1024).toFile('resources/icon-only.png')
// Android adaptive icon: the launcher crops to ~66% of the canvas, so keep the glyph small
await png(svg({ background: false, scale: 0.56 }), 1024).toFile('resources/icon-foreground.png')
await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#000000' } }).png().toFile('resources/icon-background.png')

const mark = await png(svg({ background: false, scale: 0.9 }), 900).toBuffer()
for (const name of ['splash', 'splash-dark']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 3, background: '#000000' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toFile(`resources/${name}.png`)
}
console.log('icons written: public/favicon.svg, resources/*.png')
