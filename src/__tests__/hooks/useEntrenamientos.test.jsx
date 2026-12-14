/**
 * Hook useEntrenamientos: carga inicial, recarga, errores, conservación de
 * datos previos y cancelación al desmontar. Se usa renderHook de RTL.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { useEntrenamientos } from "../../hooks/useEntrenamientos";
import { server } from "../../mocks/server";

describe("useEntrenamientos", () => {
  it("empieza cargando y luego entrega el listado", async () => {
    const { result } = renderHook(() => useEntrenamientos());

    expect(result.current.cargando).toBe(true);

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.entrenamientos).toHaveLength(8);
    expect(result.current.error).toBe("");
  });

  it("informa el error de la carga inicial", async () => {
    server.use(http.get("*/api/entrenamientos", () => HttpResponse.error()));

    const { result } = renderHook(() => useEntrenamientos());

    await waitFor(() =>
      expect(result.current.error).toBe(
        "Ocurrió un error de conexión, por favor intente nuevamente."
      )
    );
    expect(result.current.cargando).toBe(false);
  });

  it("conserva los datos previos si una recarga falla", async () => {
    const { result } = renderHook(() => useEntrenamientos());
    await waitFor(() => expect(result.current.cargando).toBe(false));

    server.use(
      http.get("*/api/entrenamientos", () => HttpResponse.json({}, { status: 500 }), {
        once: true,
      })
    );
    await act(() => result.current.cargar());

    expect(result.current.error).toBe("Error interno del servidor");
    expect(result.current.entrenamientos).toHaveLength(8);

    await act(() => result.current.cargar());
    expect(result.current.error).toBe("");
  });

  it("cancela la petición inicial al desmontar sin actualizar el estado", async () => {
    const espiaFetch = vi.spyOn(globalThis, "fetch");
    const { unmount } = renderHook(() => useEntrenamientos());

    await waitFor(() => expect(espiaFetch).toHaveBeenCalled());
    const [, opciones] = espiaFetch.mock.calls[0];
    expect(opciones.signal.aborted).toBe(false);

    unmount();

    expect(opciones.signal.aborted).toBe(true);
  });
});
