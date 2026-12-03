import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))

/**
 * <include src="sections/hero/hero.html"></include>
 * Junta as seções em HTML estático (bom para SEO e sem JS para montar a página).
 * Os caminhos partem de /src.
 */
function htmlIncludes() {
  const tag = /<include\s+src="([^"]+)"\s*(?:\/>|><\/include>)/g
  const expand = (html, depth = 0) => {
    if (depth > 8) throw new Error('include: profundidade demais')
    return html.replace(tag, (_, file) =>
      expand(fs.readFileSync(path.resolve(root, 'src', file), 'utf8'), depth + 1),
    )
  }
  return {
    name: 'html-includes',
    transformIndexHtml: { order: 'pre', handler: (html) => expand(html) },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.html')) server.ws.send({ type: 'full-reload' })
    },
  }
}

export default defineConfig({
  plugins: [htmlIncludes()],
  server: { port: 5180, host: true },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(root, 'index.html'),
        sistema: path.resolve(root, 'sistema.html'),
      },
    },
  },
})
