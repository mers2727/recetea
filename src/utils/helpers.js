// Crea un error con código HTTP para pasarlo a next() (lo recoge el middleware de errores)
export function httpError(status, message, details) {
  const err = new Error(message);
  err.status = status;
  if (details) err.details = details;
  return err;
}

// Datos del usuario que se pueden devolver al cliente (nunca la contraseña)
export function userResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    favorites: user.favorites,
    createdAt: user.createdAt,
  };
}

// Control de acceso basado en propiedad: el dueño del recurso o un administrador
export function isOwnerOrAdmin(user, ownerId) {
  return user.role === "admin" || String(ownerId) === String(user._id);
}

// Escapa los caracteres especiales para buscar el texto del usuario de forma literal en una RegExp
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Lee page y limit de la query string con valores por defecto y un máximo
export function getPagination(query, defaultLimit = 12) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || defaultLimit, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
}
