import { Link } from "react-router";
import EstadoCarga from "../componentes/EstadoCarga";
import MensajeError from "../componentes/MensajeError";
import { calcularResumen } from "../utilidades/resumenPlan";

/** "Mi plan": seguimiento de los entrenamientos registrados (REST). */
export default function MiPlan({
  plan,
  cargando,
  procesando,
  error,
  recargar,
  alternarCompletado,
  quitar,
}) {
  const resumen = calcularResumen(plan);

  return (
    <section>
      <h1>Mi plan de entrenamiento</h1>

      {cargando && <EstadoCarga mensaje="Cargando tu plan..." />}

      {error && (
        <MensajeError
          mensaje={error}
          onReintentar={recargar}
          deshabilitado={cargando}
        />
      )}

      {!cargando && plan.length === 0 && (
        <div className="vacio">
          <p>Aún no tienes entrenamientos en tu plan.</p>
          <Link className="boton-enlace" to="/entrenamientos">
            Explorar entrenamientos
          </Link>
        </div>
      )}

      {!cargando && plan.length > 0 && (
        <>
          <section className="resumen" aria-label="Resumen del plan">
            <p>
              <strong>{resumen.completados}</strong> de{" "}
              <strong>{resumen.total}</strong> entrenamientos completados
            </p>
            <p>
              {resumen.minutosCompletados} de {resumen.minutosTotales} minutos
              realizados
            </p>
            <progress
              max="100"
              value={resumen.progreso}
              aria-label="Progreso del plan"
            >
              {resumen.progreso}%
            </progress>
            <p className="porcentaje">{resumen.progreso}% completado</p>
          </section>

          <ul className="lista-plan">
            {plan.map((registro) => (
              <li
                key={registro.id}
                className={registro.completado ? "completado" : undefined}
              >
                <label>
                  <input
                    type="checkbox"
                    checked={registro.completado}
                    disabled={procesando}
                    onChange={() => alternarCompletado(registro)}
                    aria-label={`Marcar ${registro.titulo} como completado`}
                  />
                  <span className="titulo-plan">{registro.titulo}</span>
                </label>
                <span className="meta">
                  {registro.categoria} · {registro.duracionMin} min
                </span>
                <Link
                  to={`/entrenamientos/${registro.entrenamientoId}`}
                  aria-label={`Ver detalle de ${registro.titulo}`}
                >
                  Detalle
                </Link>
                <button
                  type="button"
                  className="peligro"
                  onClick={() => quitar(registro.id)}
                  disabled={procesando}
                  aria-label={`Quitar ${registro.titulo} del plan`}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
