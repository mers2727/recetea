import express from "express";
import * as userController from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idRule } from "../validators/recipe.validators.js";
import { changePasswordRules, deleteAccountRules, updateProfileRules } from "../validators/user.validators.js";

const router = express.Router();

// Las rutas /me se definen antes que /:id para que "me" no se interprete como un id
router.get("/me/favorites", authenticate, userController.getMyFavorites);
router.patch("/me", authenticate, updateProfileRules, validate, userController.updateMe);
router.put("/me/password", authenticate, changePasswordRules, validate, userController.changePassword);
router.delete("/me", authenticate, deleteAccountRules, validate, userController.deleteMe);

router.get("/:id", idRule, validate, userController.getProfile);

export default router;
