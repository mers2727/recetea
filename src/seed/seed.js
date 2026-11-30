import bcrypt from "bcrypt";
import config from "../config/config.js";
import { Recipe } from "../models/recipe.js";
import { Review } from "../models/review.js";
import { User } from "../models/user.js";
import { updateRecipeRating } from "../services/recipe.service.js";
import { demoFavorites, demoRecipes, demoReviews, demoUsers } from "./demoData.js";

// Carga datos de demostración.
//  - reset = false: solo si la base de datos está vacía
//  - reset = true: borra todo y vuelve a cargar
export async function seedDatabase(reset = false) {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !reset) {
    return "La base de datos ya tiene datos: no se cargan los datos de demo";
  }

  await Review.deleteMany({});
  await Recipe.deleteMany({});
  await User.deleteMany({});

  // Administrador
  await User.create({
    name: "Administración Recetea",
    email: config.adminEmail,
    password: await bcrypt.hash(config.adminPassword, config.saltRounds),
    role: "admin",
    bio: "Cuenta de administración de la plataforma.",
  });

  // Usuarios de ejemplo (se guardan por su clave: lucia, carlos, marta)
  const users = {};
  for (const demoUser of demoUsers) {
    users[demoUser.key] = await User.create({
      name: demoUser.name,
      email: demoUser.email,
      password: await bcrypt.hash(demoUser.password, config.saltRounds),
      bio: demoUser.bio,
    });
  }

  // Recetas (se crean en orden para que "más recientes" tenga sentido)
  const recipes = [];
  for (const demoRecipe of demoRecipes) {
    const { author, ...data } = demoRecipe;
    recipes.push(await Recipe.create({ ...data, author: users[author]._id }));
  }

  // Reseñas: [usuario, índice de la receta, puntuación, comentario]
  for (const [userKey, recipeIndex, rating, comment] of demoReviews) {
    await Review.create({ user: users[userKey]._id, recipe: recipes[recipeIndex]._id, rating, comment });
  }
  for (const recipe of recipes) {
    await updateRecipeRating(recipe._id);
  }

  // Favoritos: [usuario, índices de recetas]
  for (const [userKey, indexes] of demoFavorites) {
    users[userKey].favorites = indexes.map((i) => recipes[i]._id);
    await users[userKey].save();
  }

  return `Datos de demo cargados: ${demoUsers.length + 1} usuarios, ${recipes.length} recetas y ${demoReviews.length} reseñas`;
}
