import { NavLink, Route, Routes } from "react-router";
import { useEntrenamientos } from "./hooks/useEntrenamientos";
import { usePlan } from "./hooks/usePlan";
import DetalleEntrenamiento from "./pages/DetalleEntrenamiento";
import Entrenamientos from "./pages/Entrenamientos";
import Inicio from "./pages/Inicio";
import MiPlan from "./pages/MiPlan";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada";
import "./App.css";

/**
 * Componente raíz: navegación y rutas.
 * El estado del listado (REST) y de "Mi plan" (REST) vive aquí para que se
 * comparta entre páginas; el detalle se consulta con GraphQL en su página.
 */
export default function App() {
  const { entrenamientos, cargando, error, cargar } = useEntrenamientos();
  const plan = usePlan();

  return (
    <div className="contenedor">
      <header className="cabecera">
        <span className="marca" aria-hidden="true">
          🏋️ DuocGym
        </span>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            Inicio
          </NavLink>
          <NavLink to="/entrenamientos" end>
            Entrenamientos
          </NavLink>
          <NavLink to="/mi-plan">Mi plan</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route
            path="/entrenamientos"
            element={
              <Entrenamientos
                entrenamientos={entrenamientos}
                cargando={cargando}
                error={error}
                cargarEntrenamientos={cargar}
              />
            }
          />
          <Route
            path="/entrenamientos/:id"
            element={
              <DetalleEntrenamiento
                plan={plan.plan}
                procesandoPlan={plan.procesando}
                errorPlan={plan.error}
                agregarAlPlan={plan.agregar}
              />
            }
          />
          <Route
            path="/mi-plan"
            element={
              <MiPlan
                plan={plan.plan}
                cargando={plan.cargando}
                procesando={plan.procesando}
                error={plan.error}
                recargar={plan.recargar}
                alternarCompletado={plan.alternarCompletado}
                quitar={plan.quitar}
              />
            }
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>

      <footer className="pie">
        <small>© {new Date().getFullYear()} DuocGym · Entrena con constancia</small>
      </footer>
    </div>
  );
}
