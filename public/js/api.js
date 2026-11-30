// =========================================================
// api.js · Sesión del usuario y comunicación con la API (Fetch API)
// =========================================================

const API_URL = "/api/v1";

// ----- Sesión guardada en localStorage -----

function getToken() {
  return localStorage.getItem("token");
}

function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// ----- Errores de la API -----

class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || [];
  }
}

// ----- Petición genérica a la API -----
// Añade el token (Authorization: Bearer) y convierte las respuestas de error en ApiError
async function apiRequest(path, method = "GET", body) {
  const options = { method, headers: {} };

  const token = getToken();
  if (token) {
    options.headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + path, options);
  } catch (error) {
    throw new ApiError(0, "No se ha podido conectar con el servidor");
  }

  // 204 No Content: no hay cuerpo que leer
  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    // Si el token ha caducado o ya no es válido, se cierra la sesión local
    if (response.status === 401 && token) {
      clearSession();
    }
    throw new ApiError(response.status, data.error.message, data.error.details);
  }

  return data;
}

// Categorías y dificultades. Se piden una vez y se guardan en sessionStorage.
async function getMeta() {
  const saved = sessionStorage.getItem("meta");
  if (saved) {
    return JSON.parse(saved);
  }
  const response = await apiRequest("/meta");
  sessionStorage.setItem("meta", JSON.stringify(response.data));
  return response.data;
}
