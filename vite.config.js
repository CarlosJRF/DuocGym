import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig } from 'vite'

// https://vite.dev/config/  ·  https://vitest.dev/config/
export default defineConfig({
  // Permite publicar en la raíz o bajo una subruta (por ejemplo, GitHub Pages).
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    // React + Apollo Client + GraphQL suman ~600 kB sin comprimir (~180 kB
    // gzip). MSW ya se carga en un chunk aparte mediante import dinámico.
    chunkSizeWarningLimit: 700,
  },
  test: {
    // jsdom simula el DOM del navegador para React Testing Library.
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    // describe/it/expect/vi disponibles sin importarlos (estilo Jest).
    globals: true,
    setupFiles: ['./src/pruebas/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      // skipFull: false → la tabla muestra también los archivos al 100 %.
      reporter: [['text', { skipFull: false }], 'html', 'lcov'],
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'src/main.jsx',
        'src/mocks/**',
        'src/pruebas/**',
        'src/__tests__/**',
        'src/**/*.test.{js,jsx}',
      ],
      // Si la cobertura baja de estos valores, `npm run test:coverage` falla.
      thresholds: {
        statements: 90,
        functions: 90,
        lines: 90,
        branches: 80,
      },
    },
  },
})
