/**
 * Construye una URL absoluta para un recurso del backend (real o simulado).
 *
 * - `import.meta.env.BASE_URL` termina siempre en "/", tanto en la raíz como
 *   al publicar bajo una subruta (por ejemplo, GitHub Pages: "/DuocGym/").
 * - Se usa `window.location.origin` para devolver una URL absoluta: el `fetch`
 *   de Node que usa Vitest no resuelve rutas relativas, mientras que el
 *   navegador acepta ambas. Así el mismo código funciona en los dos entornos.
 */
export function construirUrl(ruta) {
  const rutaLimpia = ruta.replace(/^\//, "");
  return new URL(
    `${import.meta.env.BASE_URL}${rutaLimpia}`,
    window.location.origin
  ).toString();
}
