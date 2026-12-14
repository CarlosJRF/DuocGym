import { ApolloProvider } from "@apollo/client/react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { crearClienteApollo } from "../graphql/client";

/** Muestra la ruta actual para poder verificar navegación y query string. */
function UbicacionActual() {
  const { pathname, search } = useLocation();
  return <div data-testid="ubicacion">{`${pathname}${search}`}</div>;
}

/**
 * Renderiza un componente dentro de MemoryRouter y, si se pide, dentro de un
 * ApolloProvider con un cliente nuevo (sin caché compartida entre pruebas).
 *
 * - `ruta`: patrón de Route (ej. "/entrenamientos/:id") para componentes que
 *   usan useParams.
 * - `mostrarUbicacion`: agrega <div data-testid="ubicacion">.
 */
export function renderizar(
  ui,
  {
    initialEntries = ["/"],
    conApollo = false,
    ruta,
    mostrarUbicacion = false,
  } = {}
) {
  const contenido = ruta ? (
    <Routes>
      <Route path={ruta} element={ui} />
      <Route path="*" element={<p>Otra ruta</p>} />
    </Routes>
  ) : (
    ui
  );

  const conRouter = (
    <MemoryRouter initialEntries={initialEntries}>
      {contenido}
      {mostrarUbicacion && <UbicacionActual />}
    </MemoryRouter>
  );

  return render(
    conApollo ? (
      <ApolloProvider client={crearClienteApollo()}>{conRouter}</ApolloProvider>
    ) : (
      conRouter
    )
  );
}
