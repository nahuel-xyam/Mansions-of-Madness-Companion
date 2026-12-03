import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config'

const black = { background: '#000000' }

export default defineConfig({
  preset: {
    ...preset,
    // favicon.svg is already a full black tile, so only keep what the masks need:
    // maskable icons are cropped to an 80% circle, Apple rounds the corners.
    maskable: { ...preset.maskable, padding: 0.12, resizeOptions: black },
    apple: { ...preset.apple, padding: 0.06, resizeOptions: black },
  },
  images: ['public/favicon.svg'],
})
