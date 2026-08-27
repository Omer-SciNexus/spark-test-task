import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Bind IPv4 loopback explicitly so http://localhost:5173 works on
    // machines that resolve localhost to ::1 first.
    host: '127.0.0.1',
  },
})
