// Builds every app icon from public/art/brand-cthulhu-svgrepo-com.svg:
// white glyph on black. Writes public/favicon.svg and the PNG sources in
// resources/ that `pnpm icons` turns into PWA and Android icons/splash.
//
// Usage: node scripts/make-icons.mjs
//        node scripts/make-icons.mjs --android-xml   (after capacitor-assets, see `pnpm icons`)
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

// capacitor-assets wraps both adaptive-icon layers in a 16.7% inset, which shrinks the
// glyph to half of what the launcher shows. Our foreground already leaves room for the
// launcher mask, so drop the inset.
if (process.argv.includes('--android-xml')) {
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`
  for (const name of ['ic_launcher', 'ic_launcher_round']) writeFileSync(`android/app/src/main/res/mipmap-anydpi-v26/${name}.xml`, xml)
  console.log('adaptive icon XML written without inset')
  process.exit(0)
}

const SRC = 'public/art/brand-cthulhu-svgrepo-com.svg' // viewBox 0 0 14 14, single path
const d = readFileSync(SRC, 'utf8').match(/<path d="([^"]+)"/)[1]

/** scale = how much of the 14×14 box the glyph fills (rest is padding) */
function svg({ background = true, scale = 0.78, radius = 0 } = {}) {
  const off = (7 * (1 - scale)).toFixed(3)
  const rect = background ? `<rect width="14" height="14" rx="${radius}" fill="#000"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14">${rect}<g transform="translate(${off} ${off}) scale(${scale})"><path fill="#fff" d="${d}"/></g></svg>\n`
}

const png = (s, size) => sharp(Buffer.from(s), { density: 1200 }).resize(size, size).png()

// Same look as the Android launcher icon (glyph filling ~95% of a squircle-ish tile)
writeFileSync('public/favicon.svg', svg({ radius: 3.9, scale: 0.95 }))

// Legacy square icon (Android < 8 launchers show it as is)
await png(svg({ scale: 0.84 }), 1024).toFile('resources/icon-only.png')
// Android adaptive icon: launchers show the central 72/108 (66.7%) of the layer, masked to a
// circle or squircle. At 0.66 the glyph fills ~85% of that and still clears a circular mask.
await png(svg({ background: false, scale: 0.66 }), 1024).toFile('resources/icon-foreground.png')
await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#000000' } }).png().toFile('resources/icon-background.png')

const mark = await png(svg({ background: false, scale: 0.9 }), 900).toBuffer()
for (const name of ['splash', 'splash-dark']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 3, background: '#000000' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toFile(`resources/${name}.png`)
}
console.log('icons written: public/favicon.svg, resources/*.png')
