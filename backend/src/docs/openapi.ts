export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Backend Intern Assignment API",
    version: "1.0.0",
    description: "Versioned REST API with JWT authentication, RBAC, and task CRUD."
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local server"
    }
  ],
  tags: [
    { name: "Auth" },
    { name: "Tasks" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      RegisterRequest: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "Alice" },
          email: { type: "string", example: "alice@example.com" },
          password: { type: "string", example: "StrongPass123" },
          role: { type: "string", enum: ["user", "admin"], example: "user" },
          adminKey: { type: "string", example: "admin-key" }
        }
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "alice@example.com" },
          password: { type: "string", example: "StrongPass123" }
        }
      },
      TaskRequest: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", example: "Prepare assignment demo" },
          description: { type: "string", example: "Show auth + CRUD flows" },
          completed: { type: "boolean", example: false }
        }
      }
    }
  },
  paths: {
    "/api/v1/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" }
            }
          }
        },
        responses: {
          "201": { description: "User registered" },
          "400": { description: "Validation error" },
          "409": { description: "Email already exists" }
        }
      }
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login user and receive JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" }
            }
          }
        },
        responses: {
          "200": { description: "Login successful" },
          "401": { description: "Invalid credentials" }
        }
      }
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Profile fetched" },
          "401": { description: "Unauthorized" }
        }
      }
    },
    "/api/v1/tasks": {
      get: {
        tags: ["Tasks"],
        summary: "Get current user's tasks",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Tasks fetched" },
          "401": { description: "Unauthorized" }
        }
      },
      post: {
        tags: ["Tasks"],
        summary: "Create task",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TaskRequest" }
            }
          }
        },
        responses: {
          "201": { description: "Task created" },
          "400": { description: "Validation error" },
          "401": { description: "Unauthorized" }
        }
      }
    },
    "/api/v1/tasks/all": {
      get: {
        tags: ["Tasks"],
        summary: "Get all tasks (admin only)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "All tasks fetched" },
          "403": { description: "Forbidden" }
        }
      }
    },
    "/api/v1/tasks/{id}": {
      get: {
        tags: ["Tasks"],
        summary: "Get task by id",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": { description: "Task fetched" },
          "403": { description: "Forbidden" },
          "404": { description: "Not found" }
        }
      },
      patch: {
        tags: ["Tasks"],
        summary: "Update task",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TaskRequest" }
            }
          }
        },
        responses: {
          "200": { description: "Task updated" },
          "403": { description: "Forbidden" },
          "404": { description: "Not found" }
        }
      },
      delete: {
        tags: ["Tasks"],
        summary: "Delete task",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": { description: "Task deleted" },
          "403": { description: "Forbidden" },
          "404": { description: "Not found" }
        }
      }
    }
  }
};
