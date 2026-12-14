import { ApolloProvider } from "@apollo/client/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import { apolloClient } from "./graphql/client";
import "./index.css";

async function iniciarAplicacion() {
  // No hay backend real: MSW simula la API REST y GraphQL en desarrollo y
  // también en la build estática (GitHub Pages), salvo VITE_MSW_ENABLED=false.
  const mocksHabilitados =
    import.meta.env.DEV || import.meta.env.VITE_MSW_ENABLED !== "false";

  if (mocksHabilitados) {
    const { worker } = await import("./mocks/browser");

    // Solo dentro de Cypress se expone MSW para que las pruebas E2E puedan
    // forzar errores en tiempo de ejecución (worker.use). Un visitante normal
    // nunca tiene `window.Cypress`, así que no ve ni accede a esto.
    if (window.Cypress) {
      const { graphql, http, HttpResponse } = await import("msw");
      window.msw = { worker, graphql, http, HttpResponse };
    }

    await worker.start({
      onUnhandledRequest: "bypass",
      serviceWorker: {
        url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
        options: { scope: import.meta.env.BASE_URL },
      },
    });
  }

  // BrowserRouter necesita un basename sin la barra final.
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <ApolloProvider client={apolloClient}>
        <BrowserRouter basename={basename}>
          <App />
        </BrowserRouter>
      </ApolloProvider>
    </StrictMode>
  );
}

iniciarAplicacion().catch((error) => {
  console.error("No se pudo iniciar la aplicación:", error);
  document.getElementById("root").textContent =
    "No se pudo iniciar la aplicación. Revisa la consola del navegador.";
});
