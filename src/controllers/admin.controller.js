import { Recipe } from "../models/recipe.js";
import { Review } from "../models/review.js";
import { User } from "../models/user.js";
import { CATEGORIES } from "../models/constants.js";
import { deleteUserAndRelated } from "../services/recipe.service.js";
import { escapeRegex, getPagination, httpError } from "../utils/helpers.js";

// GET /api/v1/admin/stats
export async function getStats(req, res, next) {
  try {
    const users = await User.countDocuments();
    const admins = await User.countDocuments({ role: "admin" });
    const reviews = await Review.countDocuments();
    const recipes = await Recipe.find().select("title category ratingAvg ratingCount");

    // Número de recetas por categoría
    const byCategory = CATEGORIES.map((c) => ({
      category: c.value,
      label: c.label,
      count: recipes.filter((r) => r.category === c.value).length,
    }));

    // Las 5 recetas mejor valoradas (con al menos una valoración)
    const topRecipes = recipes
      .filter((r) => r.ratingCount > 0)
      .sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount)
      .slice(0, 5);

    res.json({
      data: {
        totals: { users, admins, recipes: recipes.length, reviews },
        byCategory,
        topRecipes,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/admin/users?q=&page=&limit=
export async function getUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.q) {
      const regex = { $regex: escapeRegex(req.query.q), $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const { page, limit, skip } = getPagination(req.query, 20);
    const users = await User.find(filter)
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await User.countDocuments(filter);

    // Número de recetas de cada usuario
    const data = [];
    for (const user of users) {
      const recipeCount = await Recipe.countDocuments({ author: user._id });
      data.push({ ...user.toObject(), recipeCount });
    }

    res.json({
      data,
      pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/admin/users/:id/role
export async function updateUserRole(req, res, next) {
  try {
    // Evita que el último administrador se quite permisos a sí mismo por error
    if (req.params.id === String(req.user._id)) {
      return next(httpError(400, "No puedes cambiar tu propio rol"));
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select(
      "name email role createdAt"
    );
    if (!user) return next(httpError(404, "Usuario no encontrado"));
    res.json({ data: user, message: "Rol actualizado" });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/admin/users/:id
export async function deleteUser(req, res, next) {
  try {
    if (req.params.id === String(req.user._id)) {
      return next(httpError(400, "No puedes eliminar tu propia cuenta desde el panel"));
    }

    const user = await User.findById(req.params.id);
    if (!user) return next(httpError(404, "Usuario no encontrado"));

    await deleteUserAndRelated(user._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
