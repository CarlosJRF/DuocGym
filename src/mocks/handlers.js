/**
 * Handlers de MSW: simulan TODAS las integraciones con el backend.
 *
 * REST
 *   GET    /api/entrenamientos[?error=404|500]  → listado de entrenamientos
 *   GET    /api/plan                            → entrenamientos registrados
 *   POST   /api/plan      { entrenamientoId }   → registrar (409 si ya existe)
 *   PATCH  /api/plan/:id  { completado }        → marcar completado / pendiente
 *   DELETE /api/plan/:id                        → quitar del plan
 *
 * GraphQL
 *   query ObtenerEntrenamiento($id, $simularError) → detalle con ejercicios
 *
 * Los mismos handlers se usan en el navegador (browser.js) y en las pruebas
 * unitarias (server.js). En pruebas no se agrega demora para que sean rápidas.
 */
import { delay, graphql, http, HttpResponse } from "msw";
import { GRAPHQL_ENDPOINT } from "../graphql/endpoint";
import { detalles, entrenamientos, generarIdPlan, plan } from "./datos";

const esperar = (ms) => delay(import.meta.env.MODE === "test" ? 0 : ms);

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

const noEncontrado = (mensaje) =>
  HttpResponse.json({ mensaje }, { status: 404 });

export const handlers = [
  http.get("*/api/entrenamientos", async ({ request }) => {
    await esperar(600);

    const error = new URL(request.url).searchParams.get("error");

    if (error === "404") {
      return noEncontrado("El recurso de entrenamientos no fue encontrado");
    }

    if (error === "500") {
      return HttpResponse.json(
        { mensaje: "Error interno del servidor" },
        { status: 500 }
      );
    }

    return HttpResponse.json(entrenamientos);
  }),

  http.get("*/api/plan", async () => {
    await esperar(300);
    return HttpResponse.json(plan);
  }),

  http.post("*/api/plan", async ({ request }) => {
    await esperar(300);

    const { entrenamientoId } = await request.json();
    const entrenamiento = entrenamientos.find(
      (item) => String(item.id) === String(entrenamientoId)
    );

    if (!entrenamiento) {
      return noEncontrado("El entrenamiento no existe");
    }

    if (plan.some((item) => item.entrenamientoId === entrenamiento.id)) {
      return HttpResponse.json(
        { mensaje: "El entrenamiento ya está en tu plan" },
        { status: 409 }
      );
    }

    const registro = {
      id: generarIdPlan(),
      entrenamientoId: entrenamiento.id,
      titulo: entrenamiento.titulo,
      categoria: entrenamiento.categoria,
      duracionMin: entrenamiento.duracionMin,
      completado: false,
    };
    plan.push(registro);

    return HttpResponse.json(registro, { status: 201 });
  }),

  http.patch("*/api/plan/:id", async ({ params, request }) => {
    await esperar(300);

    const registro = plan.find((item) => String(item.id) === params.id);
    if (!registro) {
      return noEncontrado("El registro no existe en tu plan");
    }

    const { completado } = await request.json();
    registro.completado = Boolean(completado);

    return HttpResponse.json(registro);
  }),

  http.delete("*/api/plan/:id", async ({ params }) => {
    await esperar(300);

    const indice = plan.findIndex((item) => String(item.id) === params.id);
    if (indice === -1) {
      return noEncontrado("El registro no existe en tu plan");
    }

    plan.splice(indice, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  apiGraphql.query("ObtenerEntrenamiento", async ({ variables }) => {
    await esperar(500);

    if (variables?.simularError) {
      return HttpResponse.json({
        errors: [
          {
            message: "No fue posible obtener el detalle del entrenamiento.",
            extensions: { code: "ERROR_SIMULADO" },
          },
        ],
      });
    }

    const resumen = entrenamientos.find(
      (item) => String(item.id) === String(variables?.id)
    );

    if (!resumen) {
      return HttpResponse.json({ data: { entrenamiento: null } });
    }

    const detalle = detalles[resumen.id];

    return HttpResponse.json({
      data: {
        entrenamiento: {
          __typename: "Entrenamiento",
          id: String(resumen.id),
          titulo: resumen.titulo,
          categoria: resumen.categoria,
          nivel: resumen.nivel,
          duracionMin: resumen.duracionMin,
          descripcion: detalle.descripcion,
          caloriasQuemadas: detalle.caloriasQuemadas,
          equipamiento: detalle.equipamiento,
          ejercicios: detalle.ejercicios.map((item) => ({
            __typename: "Ejercicio",
            ...item,
          })),
        },
      },
    });
  }),
];
