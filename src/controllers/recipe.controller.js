import { Recipe } from "../models/recipe.js";
import { deleteRecipeAndRelated } from "../services/recipe.service.js";
import { escapeRegex, getPagination, httpError, isOwnerOrAdmin } from "../utils/helpers.js";

const SORT_OPTIONS = {
  recent: { createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  quick: { prepTime: 1 },
};

// Extrae del body solo los campos editables (protección frente a asignación masiva:
// el cliente no puede cambiar el autor ni la valoración media)
function recipeData(body) {
  return {
    title: body.title,
    description: body.description,
    ingredients: body.ingredients,
    steps: body.steps,
    prepTime: body.prepTime,
    servings: body.servings,
    difficulty: body.difficulty,
    category: body.category,
    tags: body.tags || [],
    imageUrl: body.imageUrl || "",
  };
}

// GET /api/v1/recipes?q=&category=&difficulty=&maxTime=&author=&sort=&page=&limit=
export async function getRecipes(req, res, next) {
  try {
    const { q, category, difficulty, maxTime, author, sort } = req.query;
    const filter = {};

    if (q) {
      // Búsqueda sin distinguir mayúsculas en título, etiquetas e ingredientes.
      // El texto se escapa para que se busque de forma literal.
      const regex = { $regex: escapeRegex(q), $options: "i" };
      filter.$or = [{ title: regex }, { tags: regex }, { ingredients: regex }];
    }
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (maxTime) filter.prepTime = { $lte: Number(maxTime) };
    if (author) filter.author = author;

    const { page, limit, skip } = getPagination(req.query);

    const recipes = await Recipe.find(filter)
      .sort(SORT_OPTIONS[sort] || SORT_OPTIONS.recent)
      .skip(skip)
      .limit(limit)
      .populate("author", "name");
    const total = await Recipe.countDocuments(filter);

    res.json({
      data: recipes,
      pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/recipes/:id
export async function getRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id).populate("author", "name bio");
    if (!recipe) return next(httpError(404, "Receta no encontrada"));
    res.json({ data: recipe });
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/recipes
export async function createRecipe(req, res, next) {
  try {
    const recipe = await Recipe.create({ ...recipeData(req.body), author: req.user._id });
    await recipe.populate("author", "name");
    res.status(201).json({ data: recipe, message: "Receta publicada" });
  } catch (error) {
    next(error);
  }
}

// PUT /api/v1/recipes/:id  (solo el autor o un administrador)
export async function updateRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return next(httpError(404, "Receta no encontrada"));
    if (!isOwnerOrAdmin(req.user, recipe.author)) {
      return next(httpError(403, "Solo el autor o un administrador pueden editar esta receta"));
    }

    Object.assign(recipe, recipeData(req.body));
    await recipe.save();
    await recipe.populate("author", "name");
    res.json({ data: recipe, message: "Receta actualizada" });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/recipes/:id  (solo el autor o un administrador)
export async function deleteRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return next(httpError(404, "Receta no encontrada"));
    if (!isOwnerOrAdmin(req.user, recipe.author)) {
      return next(httpError(403, "Solo el autor o un administrador pueden borrar esta receta"));
    }

    await deleteRecipeAndRelated(recipe._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/recipes/:id/favorite
export async function addFavorite(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return next(httpError(404, "Receta no encontrada"));

    const alreadyFavorite = req.user.favorites.some((id) => String(id) === String(recipe._id));
    if (!alreadyFavorite) {
      req.user.favorites.push(recipe._id);
      await req.user.save();
    }
    res.json({ data: { favorite: true }, message: "Añadida a favoritas" });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/recipes/:id/favorite
export async function removeFavorite(req, res, next) {
  try {
    req.user.favorites = req.user.favorites.filter((id) => String(id) !== req.params.id);
    await req.user.save();
    res.json({ data: { favorite: false }, message: "Eliminada de favoritas" });
  } catch (error) {
    next(error);
  }
}
