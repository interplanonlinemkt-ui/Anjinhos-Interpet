import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE: subpasta onde o site é publicado.
// GitHub Pages → "/nome-do-repo/" (o workflow preenche sozinho). Firebase Hosting ou domínio próprio → "/".
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
})
