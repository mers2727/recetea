import express from "express";
import * as recipeController from "../controllers/recipe.controller.js";
import * as reviewController from "../controllers/review.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idRule, listRecipesRules, recipeRules, reviewRules } from "../validators/recipe.validators.js";

const router = express.Router();

// Rutas públicas
router.get("/", listRecipesRules, validate, recipeController.getRecipes);
router.get("/:id", idRule, validate, recipeController.getRecipe);
router.get("/:id/reviews", idRule, validate, reviewController.getReviews);

// Rutas que requieren sesión
router.post("/", authenticate, recipeRules, validate, recipeController.createRecipe);
router.put("/:id", authenticate, idRule, recipeRules, validate, recipeController.updateRecipe);
router.delete("/:id", authenticate, idRule, validate, recipeController.deleteRecipe);

router.post("/:id/favorite", authenticate, idRule, validate, recipeController.addFavorite);
router.delete("/:id/favorite", authenticate, idRule, validate, recipeController.removeFavorite);

// Recurso anidado: reseñas de una receta
router.post("/:id/reviews", authenticate, idRule, reviewRules, validate, reviewController.createReview);

export default router;
