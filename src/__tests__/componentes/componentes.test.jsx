/**
 * Componentes de presentación: tarjeta, filtro, lista de ejercicios,
 * estado de carga y mensaje de error.
 */
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EstadoCarga from "../../componentes/EstadoCarga";
import FiltroCategoria from "../../componentes/FiltroCategoria";
import ListaEjercicios from "../../componentes/ListaEjercicios";
import MensajeError from "../../componentes/MensajeError";
import TarjetaEntrenamiento from "../../componentes/TarjetaEntrenamiento";
import { renderizar } from "../../pruebas/render";
import { entrenamientosDePrueba } from "../datosPrueba";

describe("TarjetaEntrenamiento", () => {
  it("muestra título, duración, categoría, nivel y enlace al detalle", () => {
    renderizar(<TarjetaEntrenamiento entrenamiento={entrenamientosDePrueba[1]} />);

    expect(
      screen.getByRole("heading", { name: "Fuerza tren superior" })
    ).toBeInTheDocument();
    expect(screen.getByText("⏱ 45 min")).toBeInTheDocument();
    expect(screen.getByText("Fuerza")).toHaveClass("etiqueta-fuerza");
    expect(screen.getByText("Nivel: Intermedio")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ver detalle de Fuerza tren superior" })
    ).toHaveAttribute("href", "/entrenamientos/2");
  });
});

describe("FiltroCategoria", () => {
  it("lista las categorías y notifica la selección", async () => {
    const usuario = userEvent.setup();
    const onCambiar = vi.fn();

    renderizar(
      <FiltroCategoria
        categorias={["Cardio", "Fuerza"]}
        valor=""
        onCambiar={onCambiar}
      />
    );

    const selector = screen.getByLabelText("Categoría");
    expect(selector).toHaveValue("");
    expect(
      screen.getAllByRole("option").map((opcion) => opcion.textContent)
    ).toEqual(["Todas", "Cardio", "Fuerza"]);

    await usuario.selectOptions(selector, "Fuerza");

    expect(onCambiar).toHaveBeenCalledWith("Fuerza");
  });
});

describe("ListaEjercicios", () => {
  it("muestra una fila por ejercicio con series, repeticiones y descanso", () => {
    renderizar(
      <ListaEjercicios
        ejercicios={[
          { nombre: "Burpees", series: 4, repeticiones: "40 s", descansoSeg: 20 },
          { nombre: "Trote", series: 1, repeticiones: "20 min", descansoSeg: 0 },
        ]}
      />
    );

    const tabla = screen.getByRole("table", { name: "Ejercicios" });
    expect(tabla).toBeInTheDocument();

    const filaBurpees = screen.getByRole("row", { name: /Burpees/ });
    expect(filaBurpees).toHaveTextContent("Burpees440 s20 s");
    expect(screen.getByRole("row", { name: /Trote/ })).toHaveTextContent(
      "Sin descanso"
    );
  });

  it("informa cuando no hay ejercicios", () => {
    renderizar(<ListaEjercicios ejercicios={[]} />);

    expect(
      screen.getByText("Este entrenamiento no tiene ejercicios registrados.")
    ).toBeInTheDocument();
  });
});

describe("EstadoCarga y MensajeError", () => {
  it("anuncia el mensaje de carga con role status", () => {
    renderizar(<EstadoCarga mensaje="Cargando..." />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando...");
  });

  it("muestra la alerta sin botón cuando no hay reintento", () => {
    renderizar(<MensajeError mensaje="Falló" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Falló");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("invoca onReintentar sin argumentos y respeta deshabilitado", async () => {
    const usuario = userEvent.setup();
    const onReintentar = vi.fn();

    const { rerender } = renderizar(
      <MensajeError mensaje="Falló" onReintentar={onReintentar} />
    );
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onReintentar).toHaveBeenCalledWith();

    rerender(
      <MensajeError mensaje="Falló" onReintentar={onReintentar} deshabilitado />
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeDisabled();
  });
});
