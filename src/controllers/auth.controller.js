import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { User } from "../models/user.js";
import { httpError, userResponse } from "../utils/helpers.js";

// Genera un JWT firmado con el id y el rol del usuario
function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

// POST /api/v1/auth/register
export async function register(req, res, next) {
  try {
    // Solo se leen estos tres campos: nadie puede registrarse con role: "admin"
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(httpError(409, "Ya existe una cuenta registrada con ese email"));
    }

    const hashedPassword = await bcrypt.hash(password, config.saltRounds);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      data: { token: createToken(user), user: userResponse(user) },
      message: "Cuenta creada correctamente",
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    // Mismo mensaje si falla el email o la contraseña: no se revela qué emails están registrados
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(httpError(401, "Email o contraseña incorrectos"));
    }

    res.json({
      data: { token: createToken(user), user: userResponse(user) },
      message: "Sesión iniciada",
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/auth/me
export function me(req, res) {
  res.json({ data: userResponse(req.user) });
}
