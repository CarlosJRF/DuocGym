/**
 * Servicio REST de "Mi plan": ciclo completo agregar → completar → quitar
 * contra los handlers de MSW (estado en memoria reiniciado tras cada prueba).
 */
import {
  actualizarCompletado,
  agregarAlPlan,
  obtenerPlan,
  quitarDelPlan,
} from "../../servicios/plan";

describe("servicio de plan", () => {
  it("parte con el plan vacío", async () => {
    await expect(obtenerPlan()).resolves.toEqual([]);
  });

  it("agrega, marca como completado y quita un entrenamiento", async () => {
    const registro = await agregarAlPlan(3);
    expect(registro).toEqual({
      id: 1,
      entrenamientoId: 3,
      titulo: "HIIT express",
      categoria: "HIIT",
      duracionMin: 20,
      completado: false,
    });
    await expect(obtenerPlan()).resolves.toHaveLength(1);

    const actualizado = await actualizarCompletado(registro.id, true);
    expect(actualizado.completado).toBe(true);

    await expect(quitarDelPlan(registro.id)).resolves.toBeNull();
    await expect(obtenerPlan()).resolves.toEqual([]);
  });

  it("rechaza agregar dos veces el mismo entrenamiento (409)", async () => {
    await agregarAlPlan(1);

    await expect(agregarAlPlan(1)).rejects.toMatchObject({
      status: 409,
      message: "El entrenamiento ya está en tu plan",
    });
  });

  it("responde 404 para entrenamientos o registros inexistentes", async () => {
    await expect(agregarAlPlan(999)).rejects.toMatchObject({ status: 404 });
    await expect(actualizarCompletado(999, true)).rejects.toMatchObject({
      status: 404,
    });
    await expect(quitarDelPlan(999)).rejects.toMatchObject({ status: 404 });
  });
});
