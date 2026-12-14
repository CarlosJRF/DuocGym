/**
 * Alerta de error con botón "Reintentar" opcional.
 * `children` permite agregar contenido extra (por ejemplo, un enlace).
 */
export default function MensajeError({
  mensaje,
  onReintentar,
  deshabilitado = false,
  children,
}) {
  return (
    <div className="error" role="alert">
      <p>{mensaje}</p>

      {onReintentar && (
        <button
          type="button"
          onClick={() => onReintentar()}
          disabled={deshabilitado}
        >
          Reintentar
        </button>
      )}

      {children}
    </div>
  );
}
