import { conJson, solicitar } from "./http";

/** Servicio REST de "Mi plan": registro y seguimiento de entrenamientos. */

export function obtenerPlan(signal) {
  return solicitar("api/plan", { signal });
}

export function agregarAlPlan(entrenamientoId) {
  return solicitar("api/plan", conJson("POST", { entrenamientoId }));
}

export function actualizarCompletado(id, completado) {
  return solicitar(`api/plan/${id}`, conJson("PATCH", { completado }));
}

export function quitarDelPlan(id) {
  return solicitar(`api/plan/${id}`, { method: "DELETE" });
}
