import express from "express";
import * as reviewController from "../controllers/review.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idRule } from "../validators/recipe.validators.js";

const router = express.Router();

router.delete("/:id", authenticate, idRule, validate, reviewController.deleteReview);

export default router;
