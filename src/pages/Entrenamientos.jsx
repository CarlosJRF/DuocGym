import { useSearchParams } from "react-router";
import EstadoCarga from "../componentes/EstadoCarga";
import FiltroCategoria from "../componentes/FiltroCategoria";
import MensajeError from "../componentes/MensajeError";
import TarjetaEntrenamiento from "../componentes/TarjetaEntrenamiento";

/**
 * Listado de entrenamientos obtenido por REST.
 * El filtro por categoría se guarda en la URL (?categoria=Fuerza) para que se
 * pueda compartir y se mantenga al volver desde el detalle.
 */
export default function Entrenamientos({
  entrenamientos,
  cargando,
  error,
  cargarEntrenamientos,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoria = searchParams.get("categoria") ?? "";

  const categorias = [...new Set(entrenamientos.map((item) => item.categoria))];
  const visibles = categoria
    ? entrenamientos.filter((item) => item.categoria === categoria)
    : entrenamientos;

  const cambiarCategoria = (valor) =>
    setSearchParams(valor ? { categoria: valor } : {});

  return (
    <section>
      <h1>Entrenamientos</h1>

      <div className="encabezado-seccion">
        <p>
          Elige una rutina según tu objetivo y revisa sus ejercicios antes de
          sumarla a tu plan.
        </p>
        <button
          type="button"
          className="secundario"
          onClick={() => cargarEntrenamientos()}
          disabled={cargando}
        >
          Actualizar
        </button>
      </div>

      {cargando && <EstadoCarga mensaje="Cargando entrenamientos..." />}

      {error && (
        <MensajeError
          mensaje={error}
          onReintentar={cargarEntrenamientos}
          deshabilitado={cargando}
        />
      )}

      {!cargando && !error && entrenamientos.length === 0 && (
        <p>No hay entrenamientos disponibles por el momento.</p>
      )}

      {!cargando && error && entrenamientos.length > 0 && (
        <p>Mientras tanto, puedes revisar los últimos entrenamientos cargados.</p>
      )}

      {!cargando && entrenamientos.length > 0 && (
        <>
          <div className="barra-filtro">
            <FiltroCategoria
              categorias={categorias}
              valor={categoria}
              onCambiar={cambiarCategoria}
            />
            <p aria-live="polite">
              Mostrando {visibles.length} de {entrenamientos.length}{" "}
              entrenamientos
            </p>
          </div>

          <div className="grilla">
            {visibles.map((entrenamiento) => (
              <TarjetaEntrenamiento
                key={entrenamiento.id}
                entrenamiento={entrenamiento}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
