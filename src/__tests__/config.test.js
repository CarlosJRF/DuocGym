/**
 * `construirUrl` y GRAPHQL_ENDPOINT deben respetar BASE_URL para funcionar
 * tanto en la raíz como publicados bajo una subruta (GitHub Pages).
 * Se usa vi.stubEnv + vi.resetModules para reevaluar los módulos con otro
 * valor de import.meta.env (equivalente a jest.resetModules + require).
 */
describe("construirUrl y GRAPHQL_ENDPOINT", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("construye URLs absolutas en la raíz", async () => {
    const { construirUrl } = await import("../config");
    const { GRAPHQL_ENDPOINT } = await import("../graphql/endpoint");

    expect(construirUrl("api/plan")).toBe("http://localhost/api/plan");
    expect(GRAPHQL_ENDPOINT).toBe("http://localhost/graphql");
  });

  it("respeta una publicación bajo subruta", async () => {
    vi.stubEnv("BASE_URL", "/DuocGym/");
    vi.resetModules();

    const { construirUrl } = await import("../config");
    const { GRAPHQL_ENDPOINT } = await import("../graphql/endpoint");

    expect(construirUrl("/api/plan")).toBe("http://localhost/DuocGym/api/plan");
    expect(GRAPHQL_ENDPOINT).toBe("http://localhost/DuocGym/graphql");
  });
});
