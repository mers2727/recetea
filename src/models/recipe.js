import mongoose from "mongoose";
import { CATEGORY_VALUES, DIFFICULTY_VALUES } from "./constants.js";

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    ingredients: [{ type: String, trim: true, maxlength: 150 }],
    steps: [{ type: String, trim: true, maxlength: 1000 }],
    prepTime: { type: Number, required: true, min: 1, max: 1440 }, // en minutos
    servings: { type: Number, required: true, min: 1, max: 50 },
    difficulty: { type: String, required: true, enum: DIFFICULTY_VALUES },
    category: { type: String, required: true, enum: CATEGORY_VALUES },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    imageUrl: { type: String, trim: true, default: "" },
    // Relación con el usuario que la ha publicado (se resuelve con populate)
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Media y número de valoraciones: se recalculan cada vez que cambia una reseña
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Recipe = mongoose.model("Recipe", recipeSchema);
