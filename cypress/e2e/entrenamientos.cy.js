/**
 * Pruebas E2E de DuocGym: simulan lo que haría un usuario real en el
 * navegador. La app corre con `npm run dev` y MSW (service worker) responde
 * las peticiones REST y GraphQL.
 *
 * Nota: el estado de "Mi plan" vive en memoria de la página (MSW en el
 * navegador), por eso en el flujo de registro se navega con los enlaces de
 * la app en lugar de `cy.visit`, que recargaría la página.
 */
describe("DuocGym - seguimiento de entrenamientos", () => {
  it("1. navega desde Inicio, lista los entrenamientos (REST) y filtra por categoría", () => {
    cy.visit("/");
    cy.contains("h1", "DuocGym").should("be.visible");

    // El service worker de MSW quedó registrado en el navegador.
    cy.window().then((ventana) =>
      ventana.navigator.serviceWorker.getRegistrations().then((registros) => {
        expect(registros.length).to.be.greaterThan(0);
      })
    );

    cy.contains("a", "Ver entrenamientos").click();
    cy.location("pathname").should("eq", "/entrenamientos");
    cy.contains("Cargando entrenamientos...").should("not.exist");

    cy.get("article.tarjeta").should("have.length", 8);
    cy.contains("article.tarjeta", "Carrera continua")
      .should("contain", "30 min")
      .and("contain", "Cardio");

    cy.get("select#filtro-categoria").select("Fuerza");
    cy.location("search").should("eq", "?categoria=Fuerza");
    cy.get("article.tarjeta").should("have.length", 2);
    cy.get("article.tarjeta").each((tarjeta) => {
      cy.wrap(tarjeta).should("have.attr", "data-categoria", "Fuerza");
    });
    cy.contains("Mostrando 2 de 8 entrenamientos").should("be.visible");

    cy.get("select#filtro-categoria").select("Todas");
    cy.get("article.tarjeta").should("have.length", 8);
  });

  it("2. abre el detalle de un entrenamiento con ejercicios, repeticiones y calorías (GraphQL)", () => {
    cy.visit("/entrenamientos");

    cy.contains("article.tarjeta", "Fuerza tren superior").within(() => {
      cy.contains("a", "Ver detalle").click();
    });

    cy.location("pathname").should("eq", "/entrenamientos/2");
    cy.contains("Cargando detalle del entrenamiento...").should("be.visible");

    cy.contains("h2", "Fuerza tren superior").should("be.visible");
    cy.contains("dd", "280 kcal").should("be.visible");
    cy.contains("dd", "Mancuernas, Banco").should("be.visible");
    cy.get("table.ejercicios tbody tr").should("have.length", 4);
    cy.contains("tr", "Press banca").within(() => {
      cy.get("td").eq(0).should("have.text", "4");
      cy.get("td").eq(1).should("have.text", "10");
      cy.get("td").eq(2).should("have.text", "90 s");
    });

    cy.contains("a", "Volver a entrenamientos").click();
    cy.location("pathname").should("eq", "/entrenamientos");
  });

  it("3. registra entrenamientos en Mi plan, marca uno como completado y lo quita", () => {
    cy.visit("/mi-plan");
    cy.contains("Aún no tienes entrenamientos en tu plan.").should("be.visible");

    // Registrar "HIIT express".
    cy.contains("a", "Explorar entrenamientos").click();
    cy.contains("article.tarjeta", "HIIT express").find("a").click();
    cy.contains("button", "Agregar a mi plan").click();
    cy.contains("Este entrenamiento ya está en tu plan").should("be.visible");

    // Registrar "Yoga para movilidad".
    cy.contains("a", "Volver a entrenamientos").click();
    cy.contains("article.tarjeta", "Yoga para movilidad").find("a").click();
    cy.contains("button", "Agregar a mi plan").click();
    cy.contains("a", "Ver mi plan").click();

    // Seguimiento del plan.
    cy.location("pathname").should("eq", "/mi-plan");
    cy.get(".lista-plan li").should("have.length", 2);
    cy.contains("section.resumen", "0 de 2 entrenamientos completados");
    cy.contains("0% completado").should("be.visible");

    cy.get('input[aria-label="Marcar HIIT express como completado"]').check();
    cy.get('input[aria-label="Marcar HIIT express como completado"]').should(
      "be.checked"
    );
    cy.contains("section.resumen", "1 de 2 entrenamientos completados");
    cy.contains("section.resumen", "20 de 60 minutos realizados");
    cy.contains("50% completado").should("be.visible");
    cy.contains(".lista-plan li", "HIIT express").should("have.class", "completado");

    cy.get('button[aria-label="Quitar Yoga para movilidad del plan"]').click();
    cy.get(".lista-plan li").should("have.length", 1);
    cy.contains("100% completado").should("be.visible");

    cy.get('button[aria-label="Quitar HIIT express del plan"]').click();
    cy.contains("Aún no tienes entrenamientos en tu plan.").should("be.visible");
  });

  it("4. muestra los errores del servidor (404, 500 y red) y se recupera al reintentar", () => {
    cy.visit("/entrenamientos");
    cy.get("article.tarjeta").should("have.length", 8);

    // La interfaz no expone controles de simulación al visitante.
    cy.contains("button", /simular/i).should("not.exist");

    // 404 al actualizar: alerta y se conservan los datos ya cargados.
    cy.forzarRespuesta(({ http, HttpResponse }) =>
      http.get("*/api/entrenamientos", () =>
        HttpResponse.json({}, { status: 404 })
      )
    );
    cy.contains("button", "Actualizar").click();
    cy.contains('[role="alert"]', "Recurso no encontrado").should("be.visible");
    cy.contains(
      "Mientras tanto, puedes revisar los últimos entrenamientos cargados."
    ).should("be.visible");
    cy.get("article.tarjeta").should("have.length", 8);

    // 500 al reintentar.
    cy.forzarRespuesta(({ http, HttpResponse }) =>
      http.get("*/api/entrenamientos", () =>
        HttpResponse.json({}, { status: 500 })
      )
    );
    cy.contains("button", "Reintentar").click();
    cy.contains('[role="alert"]', "Error interno del servidor").should(
      "be.visible"
    );

    // Falla de red.
    cy.forzarRespuesta(({ http, HttpResponse }) =>
      http.get("*/api/entrenamientos", () => HttpResponse.error())
    );
    cy.contains("button", "Reintentar").click();
    cy.contains('[role="alert"]', "error de conexión").should("be.visible");

    // El servidor se recupera.
    cy.restaurarRespuestas();
    cy.contains("button", "Reintentar").click();
    cy.get('[role="alert"]').should("not.exist");
    cy.contains("h2", "Carrera continua").should("be.visible");
  });

  it("5. maneja un error GraphQL en el detalle, un id inexistente y la página 404", () => {
    cy.visit("/entrenamientos");
    cy.get("article.tarjeta").should("have.length", 8);

    // El servicio GraphQL falla al abrir el detalle.
    cy.forzarRespuesta(({ graphql, HttpResponse }) =>
      graphql.query("ObtenerEntrenamiento", () =>
        HttpResponse.json({
          errors: [{ message: "No fue posible obtener el detalle del entrenamiento." }],
        })
      )
    );
    cy.contains("article.tarjeta", "Carrera continua").find("a").click();
    cy.contains(
      '[role="alert"]',
      "No fue posible obtener el detalle del entrenamiento."
    ).should("be.visible");

    // Se recupera al reintentar.
    cy.restaurarRespuestas();
    cy.contains("button", "Reintentar").click();
    cy.get('[role="alert"]').should("not.exist");
    cy.contains("h2", "Carrera continua").should("be.visible");
    cy.contains("Volver a entrenamientos").should("be.visible");

    // Identificador inexistente.
    cy.visit("/entrenamientos/999");
    cy.contains('[role="alert"]', "identificador 999").should("be.visible");
    cy.contains("a", "Ver todos los entrenamientos").click();
    cy.location("pathname").should("eq", "/entrenamientos");

    // Ruta inexistente.
    cy.visit("/ruta-inexistente");
    cy.contains("h1", "Página no encontrada").should("be.visible");
    cy.contains("a", "Volver al inicio").click();
    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "DuocGym").should("be.visible");
  });
});
