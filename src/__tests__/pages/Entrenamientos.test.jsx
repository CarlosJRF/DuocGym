/**
 * Página Entrenamientos aislada: se le entregan props y un vi.fn() como
 * `cargarEntrenamientos` para verificar estados, botones y filtro.
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Entrenamientos from "../../pages/Entrenamientos";
import { renderizar } from "../../pruebas/render";
import { entrenamientosDePrueba } from "../datosPrueba";

function renderizarPagina(props = {}, opciones = {}) {
  const cargarEntrenamientos = vi.fn();

  const utilidades = renderizar(
    <Entrenamientos
      entrenamientos={[]}
      cargando={false}
      error=""
      cargarEntrenamientos={cargarEntrenamientos}
      {...props}
    />,
    { initialEntries: ["/entrenamientos"], mostrarUbicacion: true, ...opciones }
  );

  return { ...utilidades, cargarEntrenamientos };
}

describe("Entrenamientos", () => {
  it("muestra la carga y deshabilita los botones", () => {
    renderizarPagina({ cargando: true });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando entrenamientos..."
    );
    for (const nombre of [
      "Actualizar entrenamientos",
      "Simular error 404",
      "Simular error 500",
    ]) {
      expect(screen.getByRole("button", { name: nombre })).toBeDisabled();
    }
  });

  it("muestra el estado vacío", () => {
    renderizarPagina();

    expect(
      screen.getByText("No hay entrenamientos disponibles por el momento.")
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Categoría")).not.toBeInTheDocument();
  });

  it("muestra una tarjeta por entrenamiento y el contador", () => {
    renderizarPagina({ entrenamientos: entrenamientosDePrueba });

    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(
      screen.getByText("Mostrando 3 de 3 entrenamientos")
    ).toBeInTheDocument();
  });

  it("filtra por categoría, actualiza la URL y vuelve a mostrar todas", async () => {
    const usuario = userEvent.setup();
    renderizarPagina({ entrenamientos: entrenamientosDePrueba });

    await usuario.selectOptions(screen.getByLabelText("Categoría"), "Fuerza");

    const tarjetas = screen.getAllByRole("article");
    expect(tarjetas).toHaveLength(2);
    expect(within(tarjetas[0]).getByRole("heading")).toHaveTextContent(
      "Fuerza tren superior"
    );
    expect(
      screen.queryByRole("heading", { name: "Carrera continua" })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("ubicacion")).toHaveTextContent(
      "/entrenamientos?categoria=Fuerza"
    );
    expect(
      screen.getByText("Mostrando 2 de 3 entrenamientos")
    ).toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Categoría"), "Todas");

    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByTestId("ubicacion")).toHaveTextContent(/^\/entrenamientos$/);
  });

  it("aplica el filtro que viene en la URL", () => {
    renderizarPagina(
      { entrenamientos: entrenamientosDePrueba },
      { initialEntries: ["/entrenamientos?categoria=Cardio"] }
    );

    expect(screen.getByLabelText("Categoría")).toHaveValue("Cardio");
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  it("muestra el error, permite reintentar y conserva los datos previos", async () => {
    const usuario = userEvent.setup();
    const { cargarEntrenamientos } = renderizarPagina({
      entrenamientos: entrenamientosDePrueba,
      error: "Error interno del servidor",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Error interno del servidor"
    );
    expect(
      screen.getByText(
        "Mientras tanto, puedes revisar los últimos entrenamientos cargados."
      )
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(cargarEntrenamientos).toHaveBeenCalledWith();
  });

  it("invoca cargarEntrenamientos con el argumento de cada botón", async () => {
    const usuario = userEvent.setup();
    const { cargarEntrenamientos } = renderizarPagina();

    await usuario.click(
      screen.getByRole("button", { name: "Actualizar entrenamientos" })
    );
    await usuario.click(screen.getByRole("button", { name: "Simular error 404" }));
    await usuario.click(screen.getByRole("button", { name: "Simular error 500" }));

    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(1);
    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(2, "404");
    expect(cargarEntrenamientos).toHaveBeenNthCalledWith(3, "500");
  });
});
