import bcrypt from "bcrypt";
import config from "../config/config.js";
import { Recipe } from "../models/recipe.js";
import { User } from "../models/user.js";
import { deleteUserAndRelated } from "../services/recipe.service.js";
import { httpError, userResponse } from "../utils/helpers.js";

// GET /api/v1/users/:id  → perfil público (sin email ni favoritos) y estadísticas
export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(httpError(404, "Usuario no encontrado"));

    const recipes = await Recipe.find({ author: user._id });
    const reviewsReceived = recipes.reduce((sum, r) => sum + r.ratingCount, 0);
    const ratingSum = recipes.reduce((sum, r) => sum + r.ratingAvg * r.ratingCount, 0);
    const avgRating = reviewsReceived > 0 ? Math.round((ratingSum / reviewsReceived) * 10) / 10 : 0;

    res.json({
      data: {
        user: { _id: user._id, name: user.name, bio: user.bio, role: user.role, createdAt: user.createdAt },
        stats: { recipes: recipes.length, reviewsReceived, avgRating },
      },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/users/me  → editar nombre y biografía
export async function updateMe(req, res, next) {
  try {
    if (req.body.name !== undefined) req.user.name = req.body.name;
    if (req.body.bio !== undefined) req.user.bio = req.body.bio;
    await req.user.save();
    res.json({ data: userResponse(req.user), message: "Perfil actualizado" });
  } catch (error) {
    next(error);
  }
}

// PUT /api/v1/users/me/password
export async function changePassword(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    const valid = await bcrypt.compare(req.body.currentPassword, user.password);
    if (!valid) {
      return next(
        httpError(400, "La contraseña actual no es correcta", [
          { field: "currentPassword", message: "La contraseña actual no es correcta" },
        ])
      );
    }

    user.password = await bcrypt.hash(req.body.newPassword, config.saltRounds);
    await user.save();
    res.json({ data: null, message: "Contraseña actualizada" });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/users/me  → el usuario borra su cuenta y todo su contenido
export async function deleteMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) {
      return next(
        httpError(400, "La contraseña no es correcta", [{ field: "password", message: "La contraseña no es correcta" }])
      );
    }

    await deleteUserAndRelated(user._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/users/me/favorites
export async function getMyFavorites(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "favorites",
      populate: { path: "author", select: "name" },
    });
    res.json({ data: user.favorites });
  } catch (error) {
    next(error);
  }
}
