import { body } from "express-validator";
import { ROLES } from "../models/constants.js";
import { passwordRule } from "./auth.validators.js";

export const updateProfileRules = [
  body("name", "El nombre debe tener entre 2 y 50 caracteres").optional().isString().trim().isLength({ min: 2, max: 50 }),
  body("bio", "La biografía no puede superar 300 caracteres").optional().isString().trim().isLength({ max: 300 }),
];

export const changePasswordRules = [
  body("currentPassword", "Indica tu contraseña actual").isString().notEmpty(),
  passwordRule("newPassword"),
];

export const deleteAccountRules = [body("password", "Confirma tu contraseña").isString().notEmpty()];

export const roleRules = [body("role", "Rol no válido").isIn(ROLES)];
