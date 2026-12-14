/**
 * Servicio REST de entrenamientos contra los handlers reales de MSW.
 */
import { obtenerEntrenamientos } from "../../servicios/entrenamientos";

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

  it("lanza 'Recurso no encontrado' al simular un 404", async () => {
    await expect(obtenerEntrenamientos("404")).rejects.toThrow(
      "Recurso no encontrado"
    );
  });

  it("lanza 'Error interno del servidor' al simular un 500", async () => {
    await expect(obtenerEntrenamientos("500")).rejects.toThrow(
      "Error interno del servidor"
    );
  });
});
