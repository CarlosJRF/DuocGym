/** Mensaje accesible de carga (los lectores de pantalla lo anuncian). */
export default function EstadoCarga({ mensaje }) {
  return (
    <p role="status" className="estado-carga">
      <span className="spinner" aria-hidden="true" />
      {mensaje}
    </p>
  );
}
