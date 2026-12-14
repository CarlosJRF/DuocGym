import { useQuery } from "@apollo/client/react";
import { Link, useParams, useSearchParams } from "react-router";
import EstadoCarga from "../componentes/EstadoCarga";
import ListaEjercicios from "../componentes/ListaEjercicios";
import MensajeError from "../componentes/MensajeError";
import { OBTENER_ENTRENAMIENTO } from "../graphql/operaciones";

/**
 * Detalle de un entrenamiento obtenido por GraphQL.
 * Permite agregarlo a "Mi plan" (REST) y simular un error GraphQL con
 * `?error=graphql`.
 */
export default function DetalleEntrenamiento({
  plan,
  procesandoPlan,
  errorPlan,
  agregarAlPlan,
}) {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const simularError = searchParams.get("error") === "graphql";

  const { data, loading, error, refetch } = useQuery(OBTENER_ENTRENAMIENTO, {
    variables: { id, simularError },
  });

  const entrenamiento = data?.entrenamiento;
  const enPlan = plan.some(
    (registro) => String(registro.entrenamientoId) === String(id)
  );

  return (
    <section>
      <h1>Detalle del entrenamiento</h1>

      <p>
        El listado se obtuvo mediante REST. Este detalle se consulta mediante
        GraphQL.
      </p>

      <div className="acciones">
        <Link to="/entrenamientos">Volver a entrenamientos</Link>

        {simularError ? (
          <button
            type="button"
            className="secundario"
            onClick={() => setSearchParams({})}
          >
            Desactivar error simulado
          </button>
        ) : (
          <button
            type="button"
            className="secundario"
            onClick={() => setSearchParams({ error: "graphql" })}
          >
            Simular error GraphQL
          </button>
        )}
      </div>

      {loading && <EstadoCarga mensaje="Cargando detalle del entrenamiento..." />}

      {error && (
        <MensajeError
          mensaje={error.message}
          onReintentar={simularError ? undefined : refetch}
          deshabilitado={loading}
        />
      )}

      {!loading && !error && !entrenamiento && (
        <MensajeError
          mensaje={`No se encontró un entrenamiento con el identificador ${id}.`}
        >
          <Link to="/entrenamientos">Ver todos los entrenamientos</Link>
        </MensajeError>
      )}

      {!loading && !error && entrenamiento && (
        <article className="tarjeta detalle">
          <span
            className={`etiqueta etiqueta-${entrenamiento.categoria.toLowerCase()}`}
          >
            {entrenamiento.categoria}
          </span>
          <h2>{entrenamiento.titulo}</h2>
          <p>{entrenamiento.descripcion}</p>

          <dl className="datos">
            <div>
              <dt>Duración</dt>
              <dd>{entrenamiento.duracionMin} min</dd>
            </div>
            <div>
              <dt>Nivel</dt>
              <dd>{entrenamiento.nivel}</dd>
            </div>
            <div>
              <dt>Calorías quemadas</dt>
              <dd>{entrenamiento.caloriasQuemadas} kcal</dd>
            </div>
            <div>
              <dt>Equipamiento</dt>
              <dd>{entrenamiento.equipamiento.join(", ")}</dd>
            </div>
          </dl>

          <ListaEjercicios ejercicios={entrenamiento.ejercicios} />

          <div className="acciones">
            {enPlan ? (
              <p className="exito">
                ✔ Este entrenamiento ya está en tu plan.{" "}
                <Link to="/mi-plan">Ver mi plan</Link>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => agregarAlPlan(entrenamiento.id)}
                disabled={procesandoPlan}
              >
                {procesandoPlan ? "Agregando..." : "Agregar a mi plan"}
              </button>
            )}
          </div>

          {errorPlan && <MensajeError mensaje={errorPlan} />}
        </article>
      )}
    </section>
  );
}
