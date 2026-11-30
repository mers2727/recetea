import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import yamljs from "yamljs";
import config from "./config/config.js";
import { apiNotFound, errorHandler, pageNotFound } from "./middlewares/errorHandler.js";
import apiRoutes from "./routes/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Cabeceras HTTP de seguridad (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options...)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Permite mostrar imágenes de recetas alojadas en otras webs por https
        "img-src": ["'self'", "data:", "https:"],
        // La app se sirve por http en local; en producción iría detrás de HTTPS
        "upgrade-insecure-requests": null,
      },
    },
  })
);

// CORS: solo se aceptan peticiones del origen configurado
app.use(
  cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Logs de cada petición (formato detallado en desarrollo)
app.use(morgan(config.env === "production" ? "combined" : "dev"));

// Lectura de cuerpos JSON con un tamaño máximo
app.use(express.json({ limit: "100kb" }));

// Frontend: archivos estáticos de la carpeta public (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "..", "public")));

// Documentación de la API con Swagger UI a partir del fichero OpenAPI
const swaggerDocument = yamljs.load(path.join(__dirname, "docs", "openapi.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// API REST versionada
app.use("/api/v1", apiRoutes);
app.use("/api", apiNotFound);

// Cualquier otra ruta → página 404
app.use(pageNotFound);

// Middleware de errores (siempre el último)
app.use(errorHandler);

export default app;
