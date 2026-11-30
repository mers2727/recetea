import { body } from "express-validator";

// body(campo, mensaje): el mensaje se usa para cualquier validación que falle en la cadena,
// salvo que se indique otro con withMessage().

// bcrypt solo tiene en cuenta los primeros 72 bytes, por eso el máximo.
export const passwordRule = (field) =>
  body(field, "La contraseña debe tener entre 8 y 72 caracteres")
    .isString()
    .isLength({ min: 8, max: 72 })
    .matches(/[A-Za-z]/)
    .withMessage("La contraseña debe contener al menos una letra")
    .matches(/[0-9]/)
    .withMessage("La contraseña debe contener al menos un número");

// isString() impide que se envíen objetos como { "$ne": null } (inyección NoSQL)
const emailRule = body("email", "Introduce un email válido").isString().trim().toLowerCase().isEmail();

export const registerRules = [
  body("name", "El nombre debe tener entre 2 y 50 caracteres").isString().trim().isLength({ min: 2, max: 50 }),
  emailRule,
  passwordRule("password"),
];

export const loginRules = [
  emailRule,
  body("password", "La contraseña es obligatoria").isString().notEmpty(),
];
