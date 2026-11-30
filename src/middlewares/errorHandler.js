import path from "node:path";
import { fileURLToPath } from "node:url";
import config from "../config/config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Rutas de la API que no existen → 404 en JSON
export function apiNotFound(req, res) {
  res.status(404).json({
    error: { code: 404, message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` },
  });
}

// Páginas que no existen → página 404 en HTML
export function pageNotFound(req, res) {
  res.status(404).sendFile(path.join(__dirname, "..", "..", "public", "404.html"));
}

// Middleware de errores (4 parámetros). Todas las respuestas de error tienen el mismo formato:
// { "error": { "code": 400, "message": "...", "details": [...] } }
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  // Errores conocidos de Mongoose y de express.json()
  if (err.name === "CastError") {
    status = 400;
    message = "Identificador no válido";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = "Los datos enviados no son válidos";
  } else if (err.code === 11000) {
    status = 409;
    message = "El recurso ya existe";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "El cuerpo de la petición no es un JSON válido";
  }

  // Los errores 500 se registran en el servidor, pero nunca se envían detalles internos al cliente
  if (status >= 500) {
    console.error(err.stack);
    message = config.env === "production" ? "Error interno del servidor" : err.message;
  }

  res.status(status).json({
    error: { code: status, message, details: err.details || [] },
  });
}
