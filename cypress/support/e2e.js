/**
 * Comandos para forzar respuestas del backend simulado durante las pruebas
 * E2E, sin botones ni parámetros visibles en la interfaz.
 *
 * La app expone `window.msw` (worker + utilidades de MSW) solo cuando se
 * ejecuta dentro de Cypress (ver src/main.jsx). `worker.use` agrega handlers
 * temporales que tienen prioridad sobre los normales hasta `resetHandlers`.
 */

/**
 * Agrega un handler temporal. `crearHandler` recibe { http, graphql,
 * HttpResponse } y debe devolver el handler de MSW.
 */
Cypress.Commands.add("forzarRespuesta", (crearHandler) => {
  cy.window()
    .its("msw")
    .then(({ worker, ...utilidades }) => {
      worker.use(crearHandler(utilidades));
    });
});

/** Quita los handlers temporales y vuelve a las respuestas normales. */
Cypress.Commands.add("restaurarRespuestas", () => {
  cy.window()
    .its("msw")
    .then(({ worker }) => {
      worker.resetHandlers();
    });
});
