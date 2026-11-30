import mongoose from "mongoose";
import { ROLES } from "./constants.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Se guarda el hash de bcrypt, nunca la contraseña en texto plano
    password: { type: String, required: true },
    role: { type: String, enum: ROLES, default: "user" },
    bio: { type: String, trim: true, maxlength: 300, default: "" },
    // Referencias a las recetas favoritas del usuario
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }],
  },
  { timestamps: true } // añade createdAt y updatedAt
);

export const User = mongoose.model("User", userSchema);
