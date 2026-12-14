/**
 * Cliente Apollo real contra el handler GraphQL de MSW y estructura de la
 * operación ObtenerEntrenamiento.
 */
import { graphql, HttpResponse } from "msw";
import { apolloClient, crearClienteApollo } from "../../graphql/client";
import { GRAPHQL_ENDPOINT } from "../../graphql/endpoint";
import { server } from "../../mocks/server";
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

  it("rechaza la consulta cuando el servidor responde con errores GraphQL", async () => {
    server.use(
      graphql.link(GRAPHQL_ENDPOINT).query("ObtenerEntrenamiento", () =>
        HttpResponse.json({
          errors: [{ message: "No fue posible obtener el detalle." }],
        })
      )
    );

    await expect(
      crearClienteApollo().query({
        query: OBTENER_ENTRENAMIENTO,
        variables: { id: "1" },
      })
    ).rejects.toThrow("No fue posible obtener el detalle.");
  });
});

describe("graphql/operaciones", () => {
  it("define la operación, sus variables y los campos esperados", () => {
    const definicion = OBTENER_ENTRENAMIENTO.definitions[0];

    expect(definicion.name.value).toBe("ObtenerEntrenamiento");
    expect(
      definicion.variableDefinitions.map((v) => v.variable.name.value)
    ).toEqual(["id"]);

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
