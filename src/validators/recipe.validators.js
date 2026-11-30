import { body, param, query } from "express-validator";
import { CATEGORY_VALUES, DIFFICULTY_VALUES } from "../models/constants.js";

export const idRule = [param("id", "Identificador no válido").isMongoId()];

export const listRecipesRules = [
  query("q", "La búsqueda no puede superar 60 caracteres").optional().isString().isLength({ max: 60 }),
  query("category", "Categoría no válida").optional().isIn(CATEGORY_VALUES),
  query("difficulty", "Dificultad no válida").optional().isIn(DIFFICULTY_VALUES),
  query("maxTime", "El tiempo máximo debe estar entre 1 y 1440 minutos").optional().isInt({ min: 1, max: 1440 }),
  query("author", "Autor no válido").optional().isMongoId(),
  query("sort", "Orden no válido").optional().isIn(["recent", "rating", "quick"]),
  query("page", "Página no válida").optional().isInt({ min: 1 }),
  query("limit", "El límite debe estar entre 1 y 50").optional().isInt({ min: 1, max: 50 }),
];

export const recipeRules = [
  body("title", "El título debe tener entre 3 y 100 caracteres").isString().trim().isLength({ min: 3, max: 100 }),
  body("description", "La descripción debe tener entre 10 y 1000 caracteres")
    .isString()
    .trim()
    .isLength({ min: 10, max: 1000 }),
  body("ingredients", "Añade entre 1 y 50 ingredientes").isArray({ min: 1, max: 50 }),
  body("ingredients.*", "Cada ingrediente debe tener entre 1 y 150 caracteres")
    .isString()
    .trim()
    .isLength({ min: 1, max: 150 }),
  body("steps", "Añade entre 1 y 30 pasos").isArray({ min: 1, max: 30 }),
  body("steps.*", "Cada paso debe tener entre 3 y 1000 caracteres").isString().trim().isLength({ min: 3, max: 1000 }),
  body("prepTime", "El tiempo debe estar entre 1 y 1440 minutos").isInt({ min: 1, max: 1440 }),
  body("servings", "Las raciones deben estar entre 1 y 50").isInt({ min: 1, max: 50 }),
  body("difficulty", "Dificultad no válida").isIn(DIFFICULTY_VALUES),
  body("category", "Categoría no válida").isIn(CATEGORY_VALUES),
  body("tags", "Máximo 10 etiquetas").optional().isArray({ max: 10 }),
  body("tags.*", "Cada etiqueta debe tener entre 1 y 30 caracteres").isString().trim().isLength({ min: 1, max: 30 }),
  // Solo https: evita URLs del tipo javascript:... y contenido mixto
  body("imageUrl", "La imagen debe ser una URL que empiece por https://")
    .optional({ values: "falsy" })
    .isURL({ protocols: ["https"], require_protocol: true }),
];

export const reviewRules = [
  body("rating", "La puntuación debe ser un número entero entre 1 y 5").isInt({ min: 1, max: 5 }),
  body("comment", "El comentario no puede superar 500 caracteres").optional().isString().trim().isLength({ max: 500 }),
];
