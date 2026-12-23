import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Link previews need the picture's full address. Vercel says where the site will live while building it.
const home = process.env.VERCEL_PROJECT_PRODUCTION_URL
const ogImage = { name: 'og-image', transformIndexHtml: (html: string) => (home ? html.replace('"/og.jpg"', `"https://${home}/og.jpg"`) : html) }

export default defineConfig({
  plugins: [react(), tailwindcss(), ogImage],
  // three and rapier are big on their own. Both load after the page is readable.
  build: { chunkSizeWarningLimit: 2600 },
})
