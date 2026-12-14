/**
 * Página MiPlan aislada: resumen de progreso, interacción con los checkbox
 * y botones de cada registro, estados vacío, carga y error.
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MiPlan from "../../pages/MiPlan";
import { renderizar } from "../../pruebas/render";
import { planDePrueba } from "../datosPrueba";

function renderizarMiPlan(props = {}) {
  const acciones = {
    recargar: vi.fn(),
    alternarCompletado: vi.fn(),
    quitar: vi.fn(),
  };

  renderizar(
    <MiPlan
      plan={planDePrueba}
      cargando={false}
      procesando={false}
      error=""
      {...acciones}
      {...props}
    />
  );

  return acciones;
}

describe("MiPlan", () => {
  it("muestra el estado de carga", () => {
    renderizarMiPlan({ plan: [], cargando: true });

    expect(screen.getByRole("status")).toHaveTextContent("Cargando tu plan...");
    expect(
      screen.queryByText("Aún no tienes entrenamientos en tu plan.")
    ).not.toBeInTheDocument();
  });

  it("muestra el estado vacío con enlace al catálogo", () => {
    renderizarMiPlan({ plan: [] });

    expect(
      screen.getByText("Aún no tienes entrenamientos en tu plan.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explorar entrenamientos" })
    ).toHaveAttribute("href", "/entrenamientos");
  });

  it("muestra el resumen de progreso del plan", () => {
    renderizarMiPlan();

    const resumen = screen.getByRole("region", { name: "Resumen del plan" });
    expect(resumen).toHaveTextContent("1 de 2 entrenamientos completados");
    expect(resumen).toHaveTextContent("30 de 75 minutos realizados");
    expect(resumen).toHaveTextContent("50% completado");
    expect(
      screen.getByRole("progressbar", { name: "Progreso del plan" })
    ).toHaveAttribute("value", "50");
  });

  it("lista cada registro con su estado y acciones", () => {
    renderizarMiPlan();

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass("completado");
    expect(within(items[1]).getByText("Fuerza · 45 min")).toBeInTheDocument();

    expect(
      screen.getByRole("checkbox", {
        name: "Marcar Carrera continua como completado",
      })
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", {
        name: "Marcar Fuerza tren superior como completado",
      })
    ).not.toBeChecked();
    expect(
      screen.getByRole("link", { name: "Ver detalle de Fuerza tren superior" })
    ).toHaveAttribute("href", "/entrenamientos/2");
  });

  it("alterna el completado y quita registros", async () => {
    const usuario = userEvent.setup();
    const { alternarCompletado, quitar } = renderizarMiPlan();

    await usuario.click(
      screen.getByRole("checkbox", {
        name: "Marcar Fuerza tren superior como completado",
      })
    );
    expect(alternarCompletado).toHaveBeenCalledWith(planDePrueba[1]);

    await usuario.click(
      screen.getByRole("button", { name: "Quitar Carrera continua del plan" })
    );
    expect(quitar).toHaveBeenCalledWith(1);
  });

  it("deshabilita los controles mientras se procesa una acción", () => {
    renderizarMiPlan({ procesando: true });

    for (const control of [
      ...screen.getAllByRole("checkbox"),
      ...screen.getAllByRole("button", { name: /Quitar/ }),
    ]) {
      expect(control).toBeDisabled();
    }
  });

  it("muestra el error y permite reintentar la carga", async () => {
    const usuario = userEvent.setup();
    const { recargar } = renderizarMiPlan({
      plan: [],
      error: "Error interno del servidor",
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Error interno del servidor"
    );

    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(recargar).toHaveBeenCalledOnce();
  });
});
