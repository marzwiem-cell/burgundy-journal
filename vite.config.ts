import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Writes dist/sw.js with the list of built files, so the journal opens offline. */
const offline = (): Plugin => ({
  name: 'offline',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const files = Object.keys(bundle).filter(f => !f.endsWith('.map') && f !== 'index.html').sort()
      const html = Object.values(bundle).find(b => b.fileName === 'index.html') as { source?: string } | undefined
      const version = createHash('sha256').update(files.join() + (html?.source ?? '')).digest('hex').slice(0, 12)
      const list = ['./', './manifest.webmanifest', './icon-192.png', ...files.map(f => './' + f)]
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('[/* files */]', JSON.stringify(list)) })
    },
  },
})

// `base: './'` keeps every asset path relative, so the site works at any
// GitHub Pages subpath without editing this file.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offline()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
})
