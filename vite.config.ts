import { festival } from './festival.ts'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    {name:'festival',configureServer:festival,configurePreviewServer:festival}, react(),
    tailwindcss(),
  ],
})

