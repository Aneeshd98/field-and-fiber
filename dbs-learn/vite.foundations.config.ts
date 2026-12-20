import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Neuro Foundations. It builds into dist-foundations/, and scripts/assemble-site.mjs puts it at site/foundations/.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: here('./foundations'),
  base: './',
  publicDir: false,
  plugins: [react()],
  build: { outDir: here('./dist-foundations'), emptyOutDir: true },
})
