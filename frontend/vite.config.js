import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    hmr: false // Hızlı yenilemeyi kapatıyoruz, hatanın ana kaynağı budur
  }
})