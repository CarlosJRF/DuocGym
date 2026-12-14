/**
 * Hook usePlan: flujo de datos de "Mi plan" (cargar, agregar, completar,
 * quitar) y manejo de errores de cada acción.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { usePlan } from "../../hooks/usePlan";
import { server } from "../../mocks/server";

async function renderizarPlan() {
  const utilidades = renderHook(() => usePlan());
  await waitFor(() => expect(utilidades.result.current.cargando).toBe(false));
  return utilidades;
}

describe("usePlan", () => {
  it("carga el plan inicial vacío", async () => {
    const { result } = await renderizarPlan();

    expect(result.current.plan).toEqual([]);
    expect(result.current.error).toBe("");
  });

  it("agrega, marca como completado y quita registros", async () => {
    const { result } = await renderizarPlan();

    let exito;
    await act(async () => {
      exito = await result.current.agregar(5);
    });
    expect(exito).toBe(true);
    expect(result.current.plan).toHaveLength(1);
    expect(result.current.plan[0]).toMatchObject({
      titulo: "Ciclismo indoor",
      completado: false,
    });

    await act(() => result.current.alternarCompletado(result.current.plan[0]));
    expect(result.current.plan[0].completado).toBe(true);

    await act(() => result.current.alternarCompletado(result.current.plan[0]));
    expect(result.current.plan[0].completado).toBe(false);

    await act(() => result.current.quitar(result.current.plan[0].id));
    expect(result.current.plan).toEqual([]);
    expect(result.current.procesando).toBe(false);
  });

  it("al completar un registro conserva intactos los demás", async () => {
    const { result } = await renderizarPlan();
    await act(() => result.current.agregar(1));
    await act(() => result.current.agregar(2));

    const [primero, segundo] = result.current.plan;
    await act(() => result.current.alternarCompletado(segundo));

    expect(result.current.plan[0]).toBe(primero);
    expect(result.current.plan[1]).toMatchObject({
      titulo: "Fuerza tren superior",
      completado: true,
    });
  });

  it("devuelve false y guarda el mensaje si una acción falla", async () => {
    const { result } = await renderizarPlan();
    await act(() => result.current.agregar(1));

    let exito;
    await act(async () => {
      exito = await result.current.agregar(1);
    });

    expect(exito).toBe(false);
    expect(result.current.error).toBe("El entrenamiento ya está en tu plan");
    expect(result.current.plan).toHaveLength(1);
  });

  it("informa el error de carga y permite recargar", async () => {
    server.use(
      http.get("*/api/plan", () => HttpResponse.json({}, { status: 500 }), {
        once: true,
      })
    );

    const { result } = await renderizarPlan();
    expect(result.current.error).toBe("Error interno del servidor");

    await act(() => result.current.recargar());
    expect(result.current.error).toBe("");
    expect(result.current.plan).toEqual([]);
  });

  it("guarda el error si la recarga falla", async () => {
    const { result } = await renderizarPlan();
    server.use(http.get("*/api/plan", () => HttpResponse.error()));

    await act(() => result.current.recargar());

    expect(result.current.error).toBe(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  });

  it("cancela la carga inicial al desmontar", async () => {
    const espiaFetch = vi.spyOn(globalThis, "fetch");
    const { unmount } = renderHook(() => usePlan());

    await waitFor(() => expect(espiaFetch).toHaveBeenCalled());
    const [, opciones] = espiaFetch.mock.calls[0];

    unmount();

    expect(opciones.signal.aborted).toBe(true);
  });
});
