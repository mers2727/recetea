import { Recipe } from "../models/recipe.js";
import { Review } from "../models/review.js";
import { updateRecipeRating } from "../services/recipe.service.js";
import { httpError, isOwnerOrAdmin } from "../utils/helpers.js";

// GET /api/v1/recipes/:id/reviews
export async function getReviews(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return next(httpError(404, "Receta no encontrada"));

    const reviews = await Review.find({ recipe: recipe._id }).sort({ createdAt: -1 }).populate("user", "name");
    res.json({ data: reviews });
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/recipes/:id/reviews
export async function createReview(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return next(httpError(404, "Receta no encontrada"));

    // Reglas de negocio: no se puede valorar la receta propia ni valorar dos veces
    if (String(recipe.author) === String(req.user._id)) {
      return next(httpError(403, "No puedes valorar tu propia receta"));
    }
    const existing = await Review.findOne({ recipe: recipe._id, user: req.user._id });
    if (existing) {
      return next(httpError(409, "Ya has valorado esta receta"));
    }

    const review = await Review.create({
      recipe: recipe._id,
      user: req.user._id,
      rating: req.body.rating,
      comment: req.body.comment || "",
    });
    await updateRecipeRating(recipe._id);
    await review.populate("user", "name");

    res.status(201).json({ data: review, message: "Valoración publicada" });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/reviews/:id  (autor de la reseña o administrador)
export async function deleteReview(req, res, next) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return next(httpError(404, "Reseña no encontrada"));
    if (!isOwnerOrAdmin(req.user, review.user)) {
      return next(httpError(403, "Solo el autor de la reseña o un administrador pueden borrarla"));
    }

    await Review.findByIdAndDelete(review._id);
    await updateRecipeRating(review.recipe);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
