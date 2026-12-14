# DuocGym · Seguimiento de entrenamientos

Aplicación web (React + Vite) para registrar y seguir planes de ejercicio.
El listado de entrenamientos se obtiene por **REST** y el detalle de cada uno
por **GraphQL**. No hay backend real: ambas APIs se simulan con **MSW**, tanto
en el navegador como en las pruebas.

Actividad sumativa Semana 8 · Desarrollo Frontend II (PFY2202) · forma B.

## Funcionalidades

- **Inicio** con acceso al listado.
- **Entrenamientos (REST)**: título, duración, categoría (Cardio, Fuerza, HIIT,
  Flexibilidad) y nivel; filtro por categoría guardado en la URL
  (`?categoria=Fuerza`).
- **Detalle (GraphQL)**: descripción, calorías quemadas, equipamiento y tabla de
  ejercicios con series, repeticiones y descanso.
- **Mi plan (REST)**: agregar entrenamientos desde el detalle, marcarlos como
  completados, quitarlos y ver el resumen de progreso (completados, minutos, %).
- Estados de carga, error, vacío y reintento; página 404.
- La interfaz no muestra controles de prueba: los escenarios de error se
  fuerzan desde las pruebas (ver [docs/PRUEBAS.md](docs/PRUEBAS.md)).

## Stack

| Área | Herramientas |
| --- | --- |
| App | React 19, Vite 8, React Router 8, Apollo Client 4, GraphQL |
| Mocks | MSW 2 (REST + GraphQL, navegador y Node) |
| Pruebas unitarias | Vitest 5, React Testing Library, user-event, jest-dom, cobertura v8 |
| Pruebas E2E | Cypress 16 |
| Calidad | ESLint 10 (+ plugins React Hooks, Vitest y Cypress) |
| CI/CD | GitHub Actions + GitHub Pages |

## Comandos

```bash
npm install            # Instalar dependencias
npm run dev            # Servidor de desarrollo (http://localhost:5173)
npm run build          # Build de producción (incluye 404.html para GitHub Pages)
npm run preview        # Previsualizar la build
npm run lint           # ESLint

npm test               # Pruebas unitarias (Vitest)
npm run test:watch     # Vitest en modo watch
npm run test:coverage  # Cobertura (falla si baja del 90 %)

npm run cy:open        # Cypress interactivo (requiere npm run dev)
npm run cy:run         # Cypress headless (requiere npm run dev)
npm run e2e            # Levanta Vite y ejecuta Cypress automáticamente
```

## Estructura

```
src/
├─ App.jsx, main.jsx, config.js
├─ servicios/   # clientes REST (http.js, entrenamientos.js, plan.js)
├─ graphql/     # cliente Apollo, endpoint y operación ObtenerEntrenamiento
├─ hooks/       # useEntrenamientos, usePlan
├─ componentes/ # tarjeta, filtro, tabla de ejercicios, carga, error
├─ pages/       # Inicio, Entrenamientos, DetalleEntrenamiento, MiPlan, 404
├─ utilidades/  # cálculo del resumen del plan
├─ mocks/       # datos en memoria + handlers MSW (browser.js / server.js)
├─ pruebas/     # setup de Vitest y helper renderizar()
└─ __tests__/   # pruebas unitarias organizadas por capa
cypress/e2e/    # pruebas E2E
```

## MSW en desarrollo y producción

MSW se activa en desarrollo y también en la build estática, salvo que se
defina `VITE_MSW_ENABLED=false`. El service worker se sirve desde
`public/mockServiceWorker.js`. El estado de "Mi plan" vive en memoria, por lo
que se reinicia al recargar la página.

## Publicación en GitHub Pages

El workflow `.github/workflows/ci.yml` ejecuta lint, pruebas unitarias con
cobertura y E2E en cada push/PR; en `main` además construye con
`VITE_BASE_PATH=/<repositorio>/` y publica en GitHub Pages. Para habilitarlo:
*Settings → Pages → Source: GitHub Actions*.

## Documentación de pruebas

Instalación, configuración, decisiones técnicas, cobertura y flujos E2E están
documentados en [docs/PRUEBAS.md](docs/PRUEBAS.md).
