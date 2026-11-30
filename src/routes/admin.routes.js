import express from "express";
import * as adminController from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idRule } from "../validators/recipe.validators.js";
import { roleRules } from "../validators/user.validators.js";

const router = express.Router();

// Todas las rutas de este router exigen sesión y rol "admin" (RBAC)
router.use(authenticate, authorize("admin"));

router.get("/stats", adminController.getStats);
router.get("/users", adminController.getUsers);
router.patch("/users/:id/role", idRule, roleRules, validate, adminController.updateUserRole);
router.delete("/users/:id", idRule, validate, adminController.deleteUser);

export default router;
