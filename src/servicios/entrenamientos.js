import { solicitar } from "./http";

/**
 * Servicio REST: obtiene el listado de entrenamientos disponibles.
 * `tipoError` ("404" | "500") permite simular fallos del servidor.
 */
export function obtenerEntrenamientos(tipoError = "", signal) {
  const ruta = tipoError
    ? `api/entrenamientos?error=${tipoError}`
    : "api/entrenamientos";

  return solicitar(ruta, { signal });
}
