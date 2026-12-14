/**
 * Configuración global de Vitest (se ejecuta antes de cada archivo de prueba).
 *
 * - Agrega los matchers de jest-dom (toBeInTheDocument, toHaveTextContent...).
 * - Levanta el servidor MSW con los mismos handlers que usa el navegador.
 *   `onUnhandledRequest: "error"` hace fallar la prueba si el código intenta
 *   llamar a un endpoint que no está simulado.
 * - Después de cada prueba: desmonta lo renderizado, quita handlers
 *   temporales (server.use) y restaura los datos en memoria.
 */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { reiniciarDatos } from "../mocks/datos";
import { server } from "../mocks/server";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  reiniciarDatos();
});

afterAll(() => {
  server.close();
});
