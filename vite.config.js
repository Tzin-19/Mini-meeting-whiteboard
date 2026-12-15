import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const envDir = process.cwd()
  const { PORT = '3001' } = loadEnv(mode, envDir, '')
  return {
    root: 'demo/client',
    envDir,
    plugins: [react(), tailwind()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
        '/socket.io': { target: 'http://127.0.0.1:' + PORT, ws: true },
      },
    },
    build: { outDir: '../../dist', emptyOutDir: true },
  }
})
