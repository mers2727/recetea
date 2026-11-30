import { Recipe } from "../models/recipe.js";
import { Review } from "../models/review.js";
import { User } from "../models/user.js";

// Lógica de negocio compartida por varios controladores.
// MongoDB no tiene claves foráneas, así que la integridad de las relaciones se mantiene aquí.

// Recalcula la valoración media y el número de reseñas de una receta
export async function updateRecipeRating(recipeId) {
  const reviews = await Review.find({ recipe: recipeId });
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const average = reviews.length > 0 ? total / reviews.length : 0;

  await Recipe.findByIdAndUpdate(recipeId, {
    ratingAvg: Math.round(average * 10) / 10, // un decimal
    ratingCount: reviews.length,
  });
}

// Borra una receta junto con sus reseñas y la quita de los favoritos de todos los usuarios
export async function deleteRecipeAndRelated(recipeId) {
  await Review.deleteMany({ recipe: recipeId });
  await User.updateMany({ favorites: recipeId }, { $pull: { favorites: recipeId } });
  await Recipe.findByIdAndDelete(recipeId);
}

// Borra un usuario con todo su contenido (recetas y reseñas)
export async function deleteUserAndRelated(userId) {
  const recipes = await Recipe.find({ author: userId });
  for (const recipe of recipes) {
    await deleteRecipeAndRelated(recipe._id);
  }

  // Sus reseñas en recetas de otros: se borran y se recalcula la media de esas recetas
  const reviews = await Review.find({ user: userId });
  await Review.deleteMany({ user: userId });
  for (const review of reviews) {
    await updateRecipeRating(review.recipe);
  }

  await User.findByIdAndDelete(userId);
}
