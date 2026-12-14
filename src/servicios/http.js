import { construirUrl } from "../config";

/**
 * Mensajes en español para los códigos HTTP que la aplicación conoce.
 * Cualquier otro código no exitoso se informa como error inesperado.
 */
export const MENSAJES_HTTP = {
  404: "Recurso no encontrado",
  409: "El entrenamiento ya está en tu plan",
  500: "Error interno del servidor",
};

export const MENSAJE_CONEXION =
  "Ocurrió un error de conexión, por favor intente nuevamente.";

/**
 * Realiza una petición al backend y devuelve el cuerpo JSON.
 *
 * - Respuestas no exitosas → `Error` con un mensaje legible y `status`.
 * - Fallo de red (`TypeError` de fetch) → `Error` con mensaje de conexión.
 * - Cancelación (`AbortError`) → se propaga sin cambios para que quien llama
 *   pueda ignorarla.
 * - 204 No Content → `null`.
 */
export async function solicitar(ruta, opciones = {}) {
  let respuesta;

  try {
    respuesta = await fetch(construirUrl(ruta), opciones);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(MENSAJE_CONEXION, { cause: error });
    }
    throw error;
  }

  if (!respuesta.ok) {
    const mensaje =
      MENSAJES_HTTP[respuesta.status] ??
      `Error inesperado del servidor (${respuesta.status})`;
    const error = new Error(mensaje);
    error.status = respuesta.status;
    throw error;
  }

  if (respuesta.status === 204) {
    return null;
  }

  return respuesta.json();
}

/** Opciones para enviar un cuerpo JSON. */
export function conJson(metodo, cuerpo) {
  return {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  };
}
