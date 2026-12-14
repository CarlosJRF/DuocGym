/**
 * Servicio REST de entrenamientos contra los handlers reales de MSW.
 * Los errores del servidor se fuerzan con `server.use` en cada caso.
 */
import { http, HttpResponse } from "msw";
import { server } from "../../mocks/server";
import { obtenerEntrenamientos } from "../../servicios/entrenamientos";

const responderConEstado = (status) =>
  server.use(
    http.get("*/api/entrenamientos", () => HttpResponse.json({}, { status }))
  );

describe("obtenerEntrenamientos", () => {
  it("devuelve el listado con título, duración y categoría", async () => {
    const entrenamientos = await obtenerEntrenamientos();

    expect(entrenamientos).toHaveLength(8);
    expect(entrenamientos[0]).toEqual({
      id: 1,
      titulo: "Carrera continua",
      duracionMin: 30,
      categoria: "Cardio",
      nivel: "Principiante",
    });
  });

  it("lanza 'Recurso no encontrado' cuando el servidor responde 404", async () => {
    responderConEstado(404);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "Recurso no encontrado"
    );
  });

  it("lanza 'Error interno del servidor' cuando el servidor responde 500", async () => {
    responderConEstado(500);

    await expect(obtenerEntrenamientos()).rejects.toThrow(
      "Error interno del servidor"
    );
  });
});
