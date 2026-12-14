import { solicitar } from "./http";

/** Servicio REST: obtiene el listado de entrenamientos disponibles. */
export function obtenerEntrenamientos(signal) {
  return solicitar("api/entrenamientos", { signal });
}
