import { validationResult } from "express-validator";
import { httpError } from "../utils/helpers.js";

// Se coloca después de las reglas de express-validator.
// Si algún campo no es válido responde 400 con el detalle de cada error.
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // onlyFirstError: un único mensaje por campo
    const details = errors.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
    return next(httpError(400, "Los datos enviados no son válidos", details));
  }
  next();
}
