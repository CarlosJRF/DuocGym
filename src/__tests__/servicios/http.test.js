/**
 * Pruebas de la utilidad `solicitar` (src/servicios/http.js), base de todos
 * los servicios REST. Se usan handlers MSW temporales para forzar cada
 * respuesta posible del servidor.
 */
import { http, HttpResponse } from "msw";
import { server } from "../../mocks/server";
import { conJson, MENSAJE_CONEXION, solicitar } from "../../servicios/http";

const responder = (respuesta) =>
  server.use(http.all("*/api/prueba", () => respuesta()));

describe("solicitar", () => {
  it("devuelve el JSON cuando la respuesta es exitosa", async () => {
    responder(() => HttpResponse.json({ ok: true }));

    await expect(solicitar("api/prueba")).resolves.toEqual({ ok: true });
  });

  it("acepta rutas con barra inicial", async () => {
    responder(() => HttpResponse.json({ ok: true }));

    await expect(solicitar("/api/prueba")).resolves.toEqual({ ok: true });
  });

  it("devuelve null en respuestas 204 sin contenido", async () => {
    responder(() => new HttpResponse(null, { status: 204 }));

    await expect(solicitar("api/prueba")).resolves.toBeNull();
  });

  it.each([
    [404, "Recurso no encontrado"],
    [409, "El entrenamiento ya está en tu plan"],
    [500, "Error interno del servidor"],
    [418, "Error inesperado del servidor (418)"],
  ])("traduce el código HTTP %i a un mensaje legible", async (status, mensaje) => {
    responder(() => HttpResponse.json({}, { status }));

    await expect(solicitar("api/prueba")).rejects.toMatchObject({
      message: mensaje,
      status,
    });
  });

  it("transforma un error de red (TypeError) en un mensaje de conexión", async () => {
    responder(() => HttpResponse.error());

    const promesa = solicitar("api/prueba");

    await expect(promesa).rejects.toThrow(MENSAJE_CONEXION);
    await expect(promesa).rejects.toHaveProperty("cause");
  });

  it("propaga el AbortError cuando la petición se cancela", async () => {
    responder(() => HttpResponse.json({}));
    const controlador = new AbortController();
    controlador.abort();

    await expect(
      solicitar("api/prueba", { signal: controlador.signal })
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("conJson", () => {
  it("arma las opciones de fetch con cuerpo JSON", () => {
    expect(conJson("POST", { a: 1 })).toEqual({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"a":1}',
    });
  });
});
