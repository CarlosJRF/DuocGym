/**
 * Pruebas de integración de App: navegación entre páginas y flujos de datos
 * completos (REST + GraphQL simulados con MSW), tal como los vive el usuario.
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import App from "../App";
import { server } from "../mocks/server";
import { renderizar } from "../pruebas/render";

const renderizarApp = (ruta = "/") =>
  renderizar(<App />, { initialEntries: [ruta], conApollo: true });

describe("App", () => {
  it("navega desde Inicio al listado REST de entrenamientos", async () => {
    const usuario = userEvent.setup();
    renderizarApp();

    expect(screen.getByRole("heading", { name: "DuocGym" })).toBeInTheDocument();

    await usuario.click(screen.getByRole("link", { name: "Ver entrenamientos" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Entrenamientos" })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Carrera continua" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(8);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("filtra el listado por categoría", async () => {
    const usuario = userEvent.setup();
    renderizarApp("/entrenamientos");
    await screen.findByRole("heading", { name: "Carrera continua" });

    await usuario.selectOptions(screen.getByLabelText("Categoría"), "HIIT");

    const titulos = screen
      .getAllByRole("article")
      .map((tarjeta) => within(tarjeta).getByRole("heading").textContent);
    expect(titulos).toEqual(["HIIT express", "Circuito Tabata"]);
  });

  it("muestra errores 404 y 500 al actualizar, conserva los datos y se recupera", async () => {
    const usuario = userEvent.setup();
    renderizarApp("/entrenamientos");
    await screen.findByRole("heading", { name: "Carrera continua" });

    // El servidor responde 404 solo en la siguiente petición.
    server.use(
      http.get("*/api/entrenamientos", () => HttpResponse.json({}, { status: 404 }), {
        once: true,
      })
    );
    await usuario.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Recurso no encontrado"
    );
    expect(
      screen.getByRole("heading", { name: "Carrera continua" })
    ).toBeInTheDocument();

    server.use(
      http.get("*/api/entrenamientos", () => HttpResponse.json({}, { status: 500 }), {
        once: true,
      })
    );
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Error interno del servidor"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByRole("heading", { name: "Carrera continua" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra un error de conexión si la API REST no responde", async () => {
    server.use(http.get("*/api/entrenamientos", () => HttpResponse.error()));

    renderizarApp("/entrenamientos");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ocurrió un error de conexión, por favor intente nuevamente."
    );
  });

  it("abre el detalle GraphQL, lo agrega al plan y lo sigue en Mi plan", async () => {
    const usuario = userEvent.setup();
    renderizarApp("/entrenamientos");

    await usuario.click(
      await screen.findByRole("link", { name: "Ver detalle de Ciclismo indoor" })
    );

    expect(
      await screen.findByRole("heading", { name: "Ciclismo indoor" })
    ).toBeInTheDocument();
    expect(screen.getByText("450 kcal")).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /Sprints/ })).toHaveTextContent(
      "Sprints830 s60 s"
    );

    await usuario.click(screen.getByRole("button", { name: "Agregar a mi plan" }));
    expect(
      await screen.findByText(/Este entrenamiento ya está en tu plan/)
    ).toBeInTheDocument();

    await usuario.click(screen.getByRole("link", { name: "Ver mi plan" }));

    expect(
      screen.getByRole("heading", { name: "Mi plan de entrenamiento" })
    ).toBeInTheDocument();
    const casilla = screen.getByRole("checkbox", {
      name: "Marcar Ciclismo indoor como completado",
    });
    expect(casilla).not.toBeChecked();

    await usuario.click(casilla);

    expect(await screen.findByText("100% completado")).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Resumen del plan" })
    ).toHaveTextContent("1 de 1 entrenamientos completados");
    expect(casilla).toBeChecked();

    await usuario.click(
      screen.getByRole("button", { name: "Quitar Ciclismo indoor del plan" })
    );

    expect(
      await screen.findByText("Aún no tienes entrenamientos en tu plan.")
    ).toBeInTheDocument();
  });

  it("navega con el menú principal entre las secciones", async () => {
    const usuario = userEvent.setup();
    renderizarApp();
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });

    await usuario.click(within(menu).getByRole("link", { name: "Mi plan" }));
    expect(
      await screen.findByText("Aún no tienes entrenamientos en tu plan.")
    ).toBeInTheDocument();
    expect(within(menu).getByRole("link", { name: "Mi plan" })).toHaveClass(
      "active"
    );

    await usuario.click(within(menu).getByRole("link", { name: "Inicio" }));
    expect(screen.getByRole("heading", { name: "DuocGym" })).toBeInTheDocument();
  });

  it("muestra la página no encontrada y vuelve al inicio", async () => {
    const usuario = userEvent.setup();
    renderizarApp("/ruta-inexistente");

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();

    await usuario.click(screen.getByRole("link", { name: "Volver al inicio" }));

    expect(screen.getByRole("heading", { name: "DuocGym" })).toBeInTheDocument();
  });
});
