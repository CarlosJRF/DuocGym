import { Link } from "react-router";

/** Tarjeta resumen de un entrenamiento del listado REST. */
export default function TarjetaEntrenamiento({ entrenamiento }) {
  const { id, titulo, duracionMin, categoria, nivel } = entrenamiento;

  return (
    <article className="tarjeta" data-categoria={categoria}>
      <span className={`etiqueta etiqueta-${categoria.toLowerCase()}`}>
        {categoria}
      </span>
      <h2>{titulo}</h2>
      <p className="meta">
        <span>⏱ {duracionMin} min</span>
        <span>Nivel: {nivel}</span>
      </p>
      <Link
        className="boton-enlace"
        to={`/entrenamientos/${id}`}
        aria-label={`Ver detalle de ${titulo}`}
      >
        Ver detalle
      </Link>
    </article>
  );
}
