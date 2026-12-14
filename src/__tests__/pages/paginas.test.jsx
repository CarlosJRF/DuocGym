/** Páginas estáticas: Inicio y PaginaNoEncontrada. */
import { screen } from "@testing-library/react";
import Inicio from "../../pages/Inicio";
import PaginaNoEncontrada from "../../pages/PaginaNoEncontrada";
import { renderizar } from "../../pruebas/render";

describe("Inicio", () => {
  it("presenta la aplicación y enlaza al listado", () => {
    renderizar(<Inicio />);

    expect(screen.getByRole("heading", { name: "DuocGym" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: "Ver entrenamientos" })
    ).toHaveAttribute("href", "/entrenamientos");
  });
});

describe("PaginaNoEncontrada", () => {
  it("muestra el mensaje y el enlace para volver al inicio", () => {
    renderizar(<PaginaNoEncontrada />);

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver al inicio" })
    ).toHaveAttribute("href", "/");
  });
});
