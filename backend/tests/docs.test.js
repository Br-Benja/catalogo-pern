import { jest, describe, test, expect } from "@jest/globals";

jest.unstable_mockModule("../src/config/db.js", () => ({ sql: jest.fn() }));

const { default: request } = await import("supertest");
const { default: app } = await import("../src/app.js");
const { default: SwaggerParser } = await import("@apidevtools/swagger-parser");
const { openapi } = await import("../src/docs/openapi.js");
const { default: productRoutes } = await import("../src/routes/productRoutes.js");
const { default: authRoutes } = await import("../src/routes/authRoutes.js");

// Rutas reales de Express en formato OpenAPI, p. ej. "put /api/products/{id}"
const rutasExpress = () =>
  [["/api/products", productRoutes], ["/api/auth", authRoutes]].flatMap(([base, router]) =>
    router.stack
      .filter((layer) => layer.route)
      .flatMap((layer) =>
        Object.keys(layer.route.methods).map(
          (m) => `${m} ${(base + layer.route.path).replace(/\/$/, "").replace(/:(\w+)/g, "{$1}")}`
        )
      )
  );

const rutasDocumentadas = () =>
  Object.entries(openapi.paths).flatMap(([ruta, ops]) =>
    Object.keys(ops).filter((k) => k !== "parameters").map((m) => `${m} ${ruta}`)
  );

describe("Documentación de la API (Swagger)", () => {
  test("cada ruta de Express está documentada y no se documentan rutas inexistentes", () => {
    expect(rutasExpress()).toHaveLength(8);
    expect(rutasDocumentadas().sort()).toEqual(rutasExpress().sort());
  });

  test("la especificación es OpenAPI 3 válida", async () => {
    await expect(SwaggerParser.validate(structuredClone(openapi))).resolves.toBeDefined();
  });

  test("GET /api/docs.json devuelve la especificación y /api/docs/ sirve Swagger UI", async () => {
    const spec = await request(app).get("/api/docs.json");
    expect(spec.status).toBe(200);
    expect(spec.body.openapi).toBe("3.0.3");
    const ui = await request(app).get("/api/docs/");
    expect(ui.status).toBe(200);
    expect(ui.text).toMatch(/swagger-ui/);
  });
});
