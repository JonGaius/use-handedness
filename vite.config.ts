import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// pnpm dev   → the demo (demo/index.html)
// pnpm build → the library (dist/index.js)
export default defineConfig(({ command }) =>
  command === 'serve'
    ? { root: 'demo', plugins: [react()] }
    : {
        plugins: [react()],
        build: {
          lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
          rollupOptions: { external: ['react', 'react/jsx-runtime', 'react-dom'] },
        },
      },
)
