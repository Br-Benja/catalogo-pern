/**
 * Documentación de la API en formato OpenAPI 3.0.
 * Swagger UI la muestra en /api/docs y el JSON queda en /api/docs.json.
 * Las reglas reflejan los DTO de Zod (src/dto) y los middlewares de src/middleware.
 */

const json = (schema, example) => ({ "application/json": { schema, ...(example ? { example } : {}) } });
const error = (description, message) => ({ description, content: json({ $ref: "#/components/schemas/Error" }, { success: false, message }) });

const R = {
  400: { $ref: "#/components/responses/DatosInvalidos" },
  401: { $ref: "#/components/responses/SinSesion" },
  403: { $ref: "#/components/responses/SinPermiso" },
  404: { $ref: "#/components/responses/NoEncontrado" },
  500: { $ref: "#/components/responses/ErrorServidor" },
};
const soloAdmin = [{ cookieAuth: [] }];

export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Catálogo PERN · API REST",
    version: "1.0.0",
    description:
      "API del catálogo de productos (PostgreSQL · Express · React · Node.js).\n\n" +
      "- **Consulta pública:** cualquiera puede leer el catálogo.\n" +
      "- **Escritura solo para administradores:** POST, PUT y DELETE requieren la cookie de sesión de un usuario con rol `admin`.\n" +
      "- **Para probar desde aquí:** ejecuta `POST /api/auth/login`; el navegador guarda la cookie `token` (httpOnly) y la envía sola en las siguientes peticiones.\n\n" +
      "Orden de los filtros en una escritura: `requireAuth` (401) → `requireRole(\"admin\")` (403) → validación con Zod (400) → controlador.",
  },
  servers: [{ url: "/", description: "Mismo origen que la aplicación (local o Render)" }],
  tags: [
    { name: "Productos", description: "HU01–HU04: consultar, dar de alta, editar y eliminar" },
    { name: "Autenticación", description: "INV01: inicio de sesión con roles" },
  ],
  paths: {
    "/api/products": {
      get: {
        tags: ["Productos"],
        summary: "Listar el catálogo",
        description: "Público. Si la tabla está vacía responde 200 con `data: []`.",
        operationId: "getProducts",
        responses: {
          200: { description: "Lista de productos (más recientes primero)", content: json({ $ref: "#/components/schemas/ProductList" }) },
          500: R[500],
        },
      },
      post: {
        tags: ["Productos"],
        summary: "Dar de alta un producto",
        description: "Solo administradores. El cuerpo pasa por el DTO `productInputSchema`.",
        operationId: "createProduct",
        security: soloAdmin,
        requestBody: { required: true, content: json({ $ref: "#/components/schemas/ProductInput" }) },
        responses: {
          201: { description: "Producto creado", content: json({ $ref: "#/components/schemas/ProductResponse" }) },
          400: R[400], 401: R[401], 403: R[403], 500: R[500],
        },
      },
    },
    "/api/products/{id}": {
      parameters: [{ $ref: "#/components/parameters/ProductId" }],
      get: {
        tags: ["Productos"],
        summary: "Consultar un producto",
        description: "Público. Lo usa la pantalla de edición para cargar el producto.",
        operationId: "getProduct",
        responses: {
          200: { description: "Producto encontrado", content: json({ $ref: "#/components/schemas/ProductResponse" }) },
          400: R[400], 404: R[404], 500: R[500],
        },
      },
      put: {
        tags: ["Productos"],
        summary: "Editar un producto",
        description: "Solo administradores. Se envía el formulario completo (name, price e image).",
        operationId: "updateProduct",
        security: soloAdmin,
        requestBody: { required: true, content: json({ $ref: "#/components/schemas/ProductInput" }) },
        responses: {
          200: { description: "Producto guardado", content: json({ $ref: "#/components/schemas/ProductResponse" }) },
          400: R[400], 401: R[401], 403: R[403], 404: R[404], 500: R[500],
        },
      },
      delete: {
        tags: ["Productos"],
        summary: "Eliminar un producto",
        description: "Solo administradores. Si el producto ya no existe responde 404.",
        operationId: "deleteProduct",
        security: soloAdmin,
        responses: {
          200: { description: "Producto eliminado (se devuelve la fila borrada)", content: json({ $ref: "#/components/schemas/ProductResponse" }) },
          400: R[400], 401: R[401], 403: R[403], 404: R[404], 500: R[500],
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Autenticación"],
        summary: "Iniciar sesión",
        description:
          "Valida el correo y la contraseña con bcrypt. Si son correctos firma un JWT (HS256, 2 h) y lo envía en la cookie `token` " +
          "(HttpOnly, SameSite=Strict y Secure en producción). El cuerpo nunca incluye el token ni el hash. " +
          "Máximo 10 intentos fallidos cada 15 minutos por IP.",
        operationId: "login",
        requestBody: { required: true, content: json({ $ref: "#/components/schemas/LoginInput" }) },
        responses: {
          200: {
            description: "Sesión iniciada",
            headers: { "Set-Cookie": { description: "token=<JWT>; Path=/; HttpOnly; SameSite=Strict; Max-Age=7200", schema: { type: "string" } } },
            content: json({ $ref: "#/components/schemas/UserResponse" }),
          },
          400: R[400],
          401: error("Correo o contraseña incorrectos (mismo mensaje en ambos casos)", "Correo o contraseña incorrectos"),
          429: error("Demasiados intentos fallidos", "Demasiados intentos. Espera 15 minutos e intenta de nuevo."),
          500: R[500],
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Autenticación"],
        summary: "Cerrar sesión",
        description: "Borra la cookie `token` del navegador.",
        operationId: "logout",
        responses: {
          200: { description: "Sesión cerrada", content: json({ $ref: "#/components/schemas/Message" }, { success: true, message: "Sesión cerrada" }) },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Autenticación"],
        summary: "Usuario de la sesión actual",
        description: "React lo consulta al abrir la app para saber si ya hay sesión.",
        operationId: "me",
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: "Datos públicos del usuario", content: json({ $ref: "#/components/schemas/UserResponse" }) },
          401: R[401],
        },
      },
    },
  },
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
        description: "JWT en cookie httpOnly. Se obtiene con POST /api/auth/login; el navegador lo envía solo.",
      },
    },
    parameters: {
      ProductId: {
        name: "id",
        in: "path",
        required: true,
        description: "Identificador del producto (entero positivo)",
        schema: { type: "integer", minimum: 1, maximum: 2147483647, example: 1 },
      },
    },
    schemas: {
      Product: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Audífonos inalámbricos" },
          price: { type: "number", example: 899 },
          image: { type: "string", format: "uri", example: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" },
          created_at: { type: "string", format: "date-time" },
        },
      },
      ProductInput: {
        type: "object",
        description: "DTO de entrada (Zod, `.strict()`): cualquier otro campo responde 400.",
        required: ["name", "price", "image"],
        additionalProperties: false,
        properties: {
          name: { type: "string", minLength: 1, maxLength: 255, description: "Se quitan los espacios al inicio y al final", example: "Teclado mecánico" },
          price: { type: "number", minimum: 0, exclusiveMinimum: true, maximum: 99999999.99, multipleOf: 0.01, description: "Mayor que 0 y con máximo 2 decimales; también acepta texto numérico", example: 1299.9 },
          image: { type: "string", format: "uri", pattern: "^https://", maxLength: 500, description: "Solo URL https (la CSP no muestra imágenes http)", example: "https://example.com/teclado.jpg" },
        },
      },
      ProductResponse: {
        type: "object",
        properties: { success: { type: "boolean", example: true }, data: { $ref: "#/components/schemas/Product" } },
      },
      ProductList: {
        type: "object",
        properties: { success: { type: "boolean", example: true }, data: { type: "array", items: { $ref: "#/components/schemas/Product" } } },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        additionalProperties: false,
        properties: {
          email: { type: "string", format: "email", maxLength: 255, description: "Se busca en minúsculas", example: "admin@catalogo.test" },
          password: { type: "string", format: "password", minLength: 1, maxLength: 128 },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Administrador" },
          email: { type: "string", format: "email", example: "admin@catalogo.test" },
          role: { type: "string", enum: ["admin", "usuario"], example: "admin" },
        },
      },
      UserResponse: {
        type: "object",
        properties: { success: { type: "boolean", example: true }, data: { $ref: "#/components/schemas/User" } },
      },
      Message: {
        type: "object",
        properties: { success: { type: "boolean" }, message: { type: "string" } },
      },
      Error: {
        type: "object",
        properties: { success: { type: "boolean", example: false }, message: { type: "string" } },
      },
      ValidationError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Datos inválidos" },
          errors: { type: "object", description: "Un mensaje por campo", additionalProperties: { type: "string" } },
        },
      },
    },
    responses: {
      DatosInvalidos: {
        description: "Datos o id con formato inválido (validación con Zod); no se ejecuta SQL",
        content: json({ $ref: "#/components/schemas/ValidationError" }, {
          success: false,
          message: "Datos inválidos",
          errors: { price: "El precio admite máximo 2 decimales", image: "La URL debe iniciar con https://" },
        }),
      },
      SinSesion: error("Sin sesión: falta la cookie o el token está alterado o vencido (requireAuth)", "Inicia sesión para continuar"),
      SinPermiso: error("Con sesión, pero el rol no es admin (requireRole)", "No tienes permiso para esta acción"),
      NoEncontrado: error("El producto no existe", "Producto no encontrado"),
      ErrorServidor: error("Error inesperado del servidor o de la base de datos", "Error interno del servidor"),
    },
  },
};
