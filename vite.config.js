import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/RZAM-N-Examen-Oefenen/',  // ← deze regel toevoegen
})