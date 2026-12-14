/**
 * Página DetalleEntrenamiento: consulta GraphQL real (Apollo + MSW),
 * estados de carga/error/no encontrado, error simulado por query string,
 * reintento y botón "Agregar a mi plan".
 */
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { graphql, HttpResponse } from "msw";
import { GRAPHQL_ENDPOINT } from "../../graphql/endpoint";
import { server } from "../../mocks/server";
import DetalleEntrenamiento from "../../pages/DetalleEntrenamiento";
import { renderizar } from "../../pruebas/render";
import { planDePrueba } from "../datosPrueba";

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

function renderizarDetalle(ruta = "/entrenamientos/3", props = {}) {
  const agregarAlPlan = vi.fn();

  const utilidades = renderizar(
    <DetalleEntrenamiento
      plan={[]}
      procesandoPlan={false}
      errorPlan=""
      agregarAlPlan={agregarAlPlan}
      {...props}
    />,
    {
      initialEntries: [ruta],
      ruta: "/entrenamientos/:id",
      conApollo: true,
      mostrarUbicacion: true,
    }
  );

  return { ...utilidades, agregarAlPlan };
}

describe("DetalleEntrenamiento", () => {
  it("muestra la carga y luego el detalle con ejercicios y calorías", async () => {
    renderizarDetalle();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando detalle del entrenamiento..."
    );

    expect(
      await screen.findByRole("heading", { name: "HIIT express" })
    ).toBeInTheDocument();
    expect(screen.getByText("300 kcal")).toBeInTheDocument();
    expect(screen.getByText("20 min")).toBeInTheDocument();
    expect(screen.getByText("Avanzado")).toBeInTheDocument();
    expect(screen.getByText("Ninguno")).toBeInTheDocument();
    expect(screen.getAllByRole("row", { name: /40 s/ })).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: "Volver a entrenamientos" })
    ).toHaveAttribute("href", "/entrenamientos");
  });

  it("une el equipamiento en una lista legible", async () => {
    renderizarDetalle("/entrenamientos/6");

    expect(await screen.findByText("Barra, Discos")).toBeInTheDocument();
  });

  it("informa cuando el identificador no existe", async () => {
    renderizarDetalle("/entrenamientos/999");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se encontró un entrenamiento con el identificador 999."
    );
    expect(
      screen.getByRole("link", { name: "Ver todos los entrenamientos" })
    ).toBeInTheDocument();
  });

  it("muestra el error GraphQL y se recupera al reintentar", async () => {
    const usuario = userEvent.setup();
    let llamadas = 0;

    server.use(
      apiGraphql.query("ObtenerEntrenamiento", () => {
        llamadas += 1;
        if (llamadas === 1) {
          return HttpResponse.json({
            errors: [{ message: "Servicio GraphQL no disponible" }],
          });
        }
        return HttpResponse.json({
          data: {
            entrenamiento: {
              __typename: "Entrenamiento",
              id: "3",
              titulo: "HIIT express",
              categoria: "HIIT",
              nivel: "Avanzado",
              duracionMin: 20,
              descripcion: "Intervalos",
              caloriasQuemadas: 300,
              equipamiento: ["Ninguno"],
              ejercicios: [],
            },
          },
        });
      })
    );

    renderizarDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Servicio GraphQL no disponible"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByRole("heading", { name: "HIIT express" })
    ).toBeInTheDocument();
    expect(llamadas).toBe(2);
  });

  it("activa el error simulado desde el detalle y lo desactiva", async () => {
    const usuario = userEvent.setup();
    renderizarDetalle();
    await screen.findByRole("heading", { name: "HIIT express" });

    await usuario.click(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No fue posible obtener el detalle del entrenamiento."
    );
    expect(screen.getByTestId("ubicacion")).toHaveTextContent(
      "/entrenamientos/3?error=graphql"
    );
    expect(
      screen.queryByRole("button", { name: "Reintentar" })
    ).not.toBeInTheDocument();

    await usuario.click(
      screen.getByRole("button", { name: "Desactivar error simulado" })
    );

    expect(
      await screen.findByRole("heading", { name: "HIIT express" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Simular error GraphQL" })
    ).toBeInTheDocument();
  });

  it("agrega el entrenamiento al plan con su id", async () => {
    const usuario = userEvent.setup();
    const { agregarAlPlan } = renderizarDetalle();

    await usuario.click(
      await screen.findByRole("button", { name: "Agregar a mi plan" })
    );

    expect(agregarAlPlan).toHaveBeenCalledWith("3");
  });

  it("deshabilita el botón mientras se agrega y muestra errores del plan", async () => {
    renderizarDetalle("/entrenamientos/3", {
      procesandoPlan: true,
      errorPlan: "El entrenamiento ya está en tu plan",
    });

    expect(
      await screen.findByRole("button", { name: "Agregando..." })
    ).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "El entrenamiento ya está en tu plan"
    );
  });

  it("indica cuando el entrenamiento ya está en el plan", async () => {
    renderizarDetalle("/entrenamientos/2", { plan: planDePrueba });

    expect(
      await screen.findByText(/Este entrenamiento ya está en tu plan/)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mi plan" })).toHaveAttribute(
      "href",
      "/mi-plan"
    );
    expect(
      screen.queryByRole("button", { name: "Agregar a mi plan" })
    ).not.toBeInTheDocument();
  });
});
