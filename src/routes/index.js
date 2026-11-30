import express from "express";
import { isDBConnected } from "../config/db.js";
import { CATEGORIES, DIFFICULTIES } from "../models/constants.js";
import adminRoutes from "./admin.routes.js";
import authRoutes from "./auth.routes.js";
import recipeRoutes from "./recipe.routes.js";
import reviewRoutes from "./review.routes.js";
import userRoutes from "./user.routes.js";

const router = express.Router();

// Estado del servicio (lo usa el HEALTHCHECK de Docker)
router.get("/health", (req, res) => {
  const db = isDBConnected();
  res.status(db ? 200 : 503).json({ data: { status: db ? "ok" : "error", database: db ? "up" : "down" } });
});

// Categorías y dificultades disponibles (para rellenar los desplegables del frontend)
router.get("/meta", (req, res) => {
  res.json({ data: { categories: CATEGORIES, difficulties: DIFFICULTIES } });
});

router.use("/auth", authRoutes);
router.use("/recipes", recipeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/users", userRoutes);
router.use("/admin", adminRoutes);

export default router;
