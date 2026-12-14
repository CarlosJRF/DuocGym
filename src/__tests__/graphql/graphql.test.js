/**
 * Cliente Apollo real contra el handler GraphQL de MSW y estructura de la
 * operación ObtenerEntrenamiento.
 */
import { apolloClient, crearClienteApollo } from "../../graphql/client";
import { OBTENER_ENTRENAMIENTO } from "../../graphql/operaciones";

describe("graphql/client", () => {
  it("exporta un cliente listo para usar en la aplicación", () => {
    expect(apolloClient.cache).toBeDefined();
  });

  it("consulta el detalle con ejercicios, repeticiones y calorías", async () => {
    const { data } = await crearClienteApollo().query({
      query: OBTENER_ENTRENAMIENTO,
      variables: { id: "2" },
    });

    expect(data.entrenamiento).toMatchObject({
      id: "2",
      titulo: "Fuerza tren superior",
      caloriasQuemadas: 280,
      equipamiento: ["Mancuernas", "Banco"],
    });
    expect(data.entrenamiento.ejercicios[0]).toMatchObject({
      nombre: "Press banca",
      series: 4,
      repeticiones: "10",
      descansoSeg: 90,
    });
  });

  it("devuelve null cuando el entrenamiento no existe", async () => {
    const { data } = await crearClienteApollo().query({
      query: OBTENER_ENTRENAMIENTO,
      variables: { id: "999" },
    });

    expect(data.entrenamiento).toBeNull();
  });

  it("rechaza la consulta cuando se simula un error GraphQL", async () => {
    await expect(
      crearClienteApollo().query({
        query: OBTENER_ENTRENAMIENTO,
        variables: { id: "1", simularError: true },
      })
    ).rejects.toThrow("No fue posible obtener el detalle del entrenamiento.");
  });
});

describe("graphql/operaciones", () => {
  it("define la operación, sus variables y los campos esperados", () => {
    const definicion = OBTENER_ENTRENAMIENTO.definitions[0];

    expect(definicion.name.value).toBe("ObtenerEntrenamiento");
    expect(
      definicion.variableDefinitions.map((v) => v.variable.name.value)
    ).toEqual(["id", "simularError"]);

    const campos = definicion.selectionSet.selections[0].selectionSet.selections.map(
      (seleccion) => seleccion.name.value
    );
    expect(campos).toEqual([
      "id",
      "titulo",
      "categoria",
      "nivel",
      "duracionMin",
      "descripcion",
      "caloriasQuemadas",
      "equipamiento",
      "ejercicios",
    ]);
  });
});
