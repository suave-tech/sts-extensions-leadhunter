import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { resolve } from 'path'

// Chrome extension multi-entry Vite config (no CRXJS dependency).
// HTML entries (popup, options) are resolved relative to `root: src/`, so
// their output paths mirror their source paths under dist/.
// TS entries (background, content) are bundled as standalone IIFE files
// at the dist/ root where manifest.json expects them.
export default defineConfig({
  plugins: [preact()],
  root: resolve(__dirname, 'src'),
  publicDir: resolve(__dirname, 'public'),
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup:      resolve(__dirname, 'src/popup/index.html'),
        options:    resolve(__dirname, 'src/options/index.html'),
        background: resolve(__dirname, 'src/background/service_worker.ts'),
        content:    resolve(__dirname, 'src/content/detector.ts'),
      },
      output: {
        // background.js and content.js land at dist/ root (manifest expects them there).
        // popup/options JS chunks land next to their HTML files automatically.
        entryFileNames: (chunk) =>
          ['background', 'content'].includes(chunk.name)
            ? '[name].js'
            : 'assets/[name]-[hash].js',
        chunkFileNames:  'assets/[name]-[hash].js',
        assetFileNames:  'assets/[name]-[hash].[ext]',
      },
    },
  },
  // Silence the "is imported but not used as a module" warning for chrome global
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
})
