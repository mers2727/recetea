import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { User } from "../models/user.js";
import { httpError } from "../utils/helpers.js";

// Autenticación basada en tokens: el cliente envía "Authorization: Bearer <token>"
export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(httpError(401, "Debes iniciar sesión para realizar esta acción"));
  }

  const token = authHeader.split(" ")[1];
  try {
    // verify comprueba la firma y la fecha de caducidad del token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Se busca el usuario en la base de datos para que un usuario borrado
    // o un cambio de rol tengan efecto inmediato aunque el token siga vigente
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(httpError(401, "La sesión ya no es válida"));
    }

    req.user = user;
    next();
  } catch (error) {
    next(httpError(401, "Token inválido o caducado"));
  }
}

// Autorización basada en roles (RBAC). Se usa después de authenticate.
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(httpError(403, "No tienes permisos para realizar esta acción"));
    }
    next();
  };
}
