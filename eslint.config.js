import js from '@eslint/js'
import vitest from '@vitest/eslint-plugin'
import pluginCypress from 'eslint-plugin-cypress'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    // Código de la aplicación (navegador + React).
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Archivos de configuración que se ejecutan en Node.
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // Pruebas unitarias con Vitest y utilidades de prueba.
    files: ['src/**/*.test.{js,jsx}', 'src/pruebas/**/*.{js,jsx}'],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'react-refresh/only-export-components': 'off',
    },
    languageOptions: {
      globals: { ...globals.vitest, ...globals.node },
    },
  },
  {
    // Pruebas E2E con Cypress.
    files: ['cypress/**/*.js'],
    extends: [pluginCypress.configs.recommended],
  },
])
