# Documentación de pruebas · DuocGym

## 1. Resumen de resultados

| Tipo | Herramienta | Resultado |
| --- | --- | --- |
| Unitarias / integración | Vitest + React Testing Library + MSW | **76 pruebas en 14 archivos, todas pasan** |
| Cobertura | @vitest/coverage-v8 | **Stmts 100 % · Funcs 100 % · Lines 100 %** · Branch 100 % |
| E2E | Cypress | **5 pruebas, todas pasan** |
| Lint | ESLint | 0 errores, 0 advertencias |

Requisito de la actividad: ≥ 90 % en sentencias, funciones y líneas, y al
menos 4 pruebas E2E.

## 2. Instalación

```bash
npm install -D vitest @vitest/coverage-v8 jsdom \
  @testing-library/react @testing-library/dom \
  @testing-library/jest-dom @testing-library/user-event \
  msw cypress start-server-and-test
npx msw init public --save   # genera public/mockServiceWorker.js
```

## 3. Configuración

### Vitest (`vite.config.js`, bloque `test`)

Vitest reutiliza la configuración de Vite (plugin React, alias,
`import.meta.env`), por lo que **no** se necesita Babel, `jest.config`,
mocks de CSS/imágenes ni `transformIgnorePatterns` para módulos ESM, que sí
requiere Jest.

| Opción | Valor | Motivo |
| --- | --- | --- |
| `environment` | `jsdom` | DOM simulado para React Testing Library |
| `environmentOptions.jsdom.url` | `http://localhost/` | origen fijo para construir URLs |
| `globals` | `true` | `describe`, `it`, `expect`, `vi` sin importar (estilo Jest) |
| `setupFiles` | `src/pruebas/setup.js` | jest-dom + servidor MSW |
| `clearMocks` / `restoreMocks` | `true` | cada prueba parte con espías limpios |
| `coverage.provider` | `v8` | cobertura nativa de Node, sin instrumentar |
| `coverage.exclude` | `main.jsx`, `mocks/`, `pruebas/`, `__tests__/` | solo se mide código de la aplicación |
| `coverage.thresholds` | 90 / 90 / 90 (branches 80) | `test:coverage` falla si la cobertura baja |

### `src/pruebas/setup.js`

- `import "@testing-library/jest-dom/vitest"` → matchers como
  `toBeInTheDocument`, `toHaveTextContent`, `toBeDisabled`.
- `server.listen({ onUnhandledRequest: "error" })` → cualquier petición sin
  handler hace fallar la prueba (garantiza que **todas** las integraciones
  estén simuladas).
- `afterEach`: `cleanup()`, `server.resetHandlers()` y `reiniciarDatos()`
  para que las pruebas no compartan estado.

### `src/pruebas/render.jsx`

`renderizar(ui, { initialEntries, conApollo, ruta, mostrarUbicacion })`
envuelve el componente en `MemoryRouter` y, si se pide, en un
`ApolloProvider` con un **cliente nuevo por prueba** (sin caché compartida).
`mostrarUbicacion` agrega un `div[data-testid="ubicacion"]` con la ruta actual
para verificar navegación y query string.

### MSW

`src/mocks/handlers.js` define **todas** las integraciones y se comparte entre
el navegador (`setupWorker`, `browser.js`) y Node (`setupServer`, `server.js`):

| Tipo | Operación | Uso |
| --- | --- | --- |
| REST | `GET /api/entrenamientos` | listado |
| REST | `GET /api/plan` · `POST /api/plan` · `PATCH /api/plan/:id` · `DELETE /api/plan/:id` | Mi plan |
| GraphQL | `query ObtenerEntrenamiento($id)` | detalle |

Los handlers solo describen el comportamiento normal del backend. Los
escenarios de error **no** tienen botones ni parámetros en la interfaz:

- **Vitest**: `server.use(...)` agrega un handler temporal (404, 500,
  `HttpResponse.error()` para fallas de red, respuestas GraphQL con `errors`);
  `server.resetHandlers()` lo descarta tras cada prueba.
- **Cypress**: cuando la app corre dentro de Cypress (`window.Cypress`),
  `src/main.jsx` expone `window.msw = { worker, http, graphql, HttpResponse }`.
  Los comandos `cy.forzarRespuesta(...)` y `cy.restaurarRespuestas()`
  (`cypress/support/e2e.js`) llaman a `worker.use` / `worker.resetHandlers`.
  Un visitante normal nunca tiene `window.Cypress`, por lo que no ve ni puede
  usar nada de esto.

### Cypress (`cypress.config.js`)

`baseUrl` `http://localhost:5173`, `defaultCommandTimeout` 10 s (los handlers
tienen pequeños delays en el navegador; se evita `cy.wait` fijo y se usan
aserciones que reintentan), sin video y con capturas en caso de fallo.
`npm run e2e` usa `start-server-and-test` para levantar Vite, esperar a que
responda y ejecutar `cypress run`.

## 4. Decisiones técnicas

- **URLs absolutas (`src/config.js`)**: el `fetch` de Node que usa Vitest no
  resuelve rutas relativas como `/api/plan`. `construirUrl()` combina
  `window.location.origin` + `BASE_URL`, lo que funciona en navegador, en
  pruebas y bajo una subruta de GitHub Pages.
- **Sin demora en pruebas**: los handlers usan `delay(0)` cuando
  `import.meta.env.MODE === "test"`; en el navegador simulan 300–600 ms para
  que se aprecien los estados de carga.
- **`__typename` en las respuestas GraphQL**: Apollo Client 4 siempre lo pide
  para normalizar la caché, así que el mock lo incluye.
- **Servicios y hooks separados de los componentes**: permiten probar la
  lógica REST (`servicios/`) y de estado (`hooks/`) de forma aislada y luego
  los flujos completos en `App.test.jsx`.
- **Consultas accesibles**: las pruebas buscan por rol y nombre accesible
  (`getByRole("button", { name: "Agregar a mi plan" })`), igual que un
  usuario o un lector de pantalla.

## 5. Pruebas unitarias e integración (`src/__tests__/`)

| Archivo | Qué verifica |
| --- | --- |
| `servicios/http.test.js` | éxito, 204, 404/409/500/otros códigos, error de red → mensaje de conexión, `AbortError` propagado |
| `servicios/entrenamientos.test.js` | listado REST y errores 404/500 forzados con `server.use` |
| `servicios/plan.test.js` | ciclo agregar → completar → quitar, 409 duplicado, 404 inexistente |
| `config.test.js` | URLs y endpoint GraphQL en raíz y bajo subruta (`vi.stubEnv` + `vi.resetModules`) |
| `graphql/graphql.test.js` | cliente Apollo real contra MSW: detalle, `null`, error GraphQL; estructura de la operación |
| `utilidades/resumenPlan.test.js` | cálculo de completados, minutos y porcentaje |
| `hooks/useEntrenamientos.test.jsx` | carga inicial, error, recarga fallida que conserva datos, abort al desmontar (`renderHook`) |
| `hooks/usePlan.test.jsx` | agregar/completar/quitar (conservando los demás registros), error de acción, error de carga y recarga, abort |
| `componentes/componentes.test.jsx` | tarjeta, filtro (`selectOptions`), tabla de ejercicios, carga, alerta con reintento |
| `pages/Entrenamientos.test.jsx` | estados, filtro por categoría + URL, error con datos previos, botón Actualizar, ausencia de controles de simulación y textos técnicos |
| `pages/DetalleEntrenamiento.test.jsx` | carga → detalle GraphQL, id inexistente, error GraphQL + Reintentar, falla de red, agregar al plan |
| `pages/MiPlan.test.jsx` | resumen y barra de progreso, checkbox y quitar, controles deshabilitados, vacío, error |
| `pages/paginas.test.jsx` | Inicio y página 404 |
| `App.test.jsx` | flujos completos: Inicio → listado, filtro, errores REST y recuperación, error de red, **listado → detalle → agregar → Mi plan → completar → quitar**, menú, 404 |

### Cobertura obtenida (`npm run test:coverage`)

```
Statements   : 100% ( 143/143 )
Branches     : 100% ( 79/79 )
Functions    : 100% ( 71/71 )
Lines        : 100% ( 134/134 )
```

El informe HTML queda en `coverage/index.html`.

## 6. Pruebas E2E (`cypress/e2e/entrenamientos.cy.js`)

| # | Flujo | Pasos clave |
| --- | --- | --- |
| 1 | Navegar y listar (REST) + filtrar | Inicio → "Ver entrenamientos", service worker MSW registrado, 8 tarjetas, filtro "Fuerza" → 2 tarjetas y `?categoria=Fuerza`, volver a "Todas" |
| 2 | Ver detalle (GraphQL) | clic en "Ver detalle" → carga → calorías, equipamiento y tabla de ejercicios (series, repeticiones, descanso) → volver |
| 3 | Registrar y seguir el plan | Mi plan vacío → agregar dos entrenamientos desde el detalle → marcar uno completado (resumen 1/2, 50 %) → quitar ambos → estado vacío |
| 4 | Errores REST | sin botones de simulación visibles; `cy.forzarRespuesta` 404 → Actualizar → alerta + datos previos; 500 → Reintentar; falla de red → Reintentar; `cy.restaurarRespuestas` → listado recuperado |
| 5 | Errores GraphQL y rutas | `cy.forzarRespuesta` GraphQL con `errors` → abrir detalle → alerta → restaurar → Reintentar → detalle; id 999 → mensaje; ruta inexistente → 404 → volver al inicio |

Ejecución: `npm run e2e` (o `npm run dev` + `npm run cy:open` para el modo
interactivo).

## 7. Diferencias respecto a Jest (proyecto de referencia)

| Jest | Vitest |
| --- | --- |
| `jest.config.cjs` + `babel.config.cjs` + plugin para `import.meta` | bloque `test` en `vite.config.js` |
| `jest-fixed-jsdom`, `transformIgnorePatterns` para ESM | ESM nativo |
| `moduleNameMapper` para CSS/imágenes | Vite procesa los imports |
| `jest.fn()`, `jest.spyOn()` | `vi.fn()`, `vi.spyOn()` |
| `jest.resetModules()` + `require()` | `vi.resetModules()` + `await import()` + `vi.stubEnv()` |
| `@testing-library/jest-dom` | `@testing-library/jest-dom/vitest` |
| `coverageThreshold` | `coverage.thresholds` |
