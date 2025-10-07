import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // any fetch to /stocks/* will be proxied to the remote API
      '/stocks': {
        target: 'https://www.randyconnolly.com/funwebdev/3rd/api',
        changeOrigin: true,
      },
    },
  },
})
