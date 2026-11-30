// =========================================================
// login.js · Inicio de sesión
// =========================================================

// Página a la que volver después de iniciar sesión.
// Solo se aceptan rutas internas ("/...") para evitar redirecciones a otras webs.
function getNextPage() {
  const next = getUrlParam("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/";
}

document.addEventListener("DOMContentLoaded", async () => {
  await initPage("login");

  // Si ya hay sesión no tiene sentido volver a entrar
  if (getCurrentUser()) {
    window.location.href = getNextPage();
    return;
  }

  const form = document.getElementById("login-form");
  const message = document.getElementById("form-message");
  const submitButton = document.getElementById("submit-button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    message.innerHTML = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Validación en el cliente (la definitiva la hace el servidor)
    if (!email || !password) {
      showAlert(message, "Introduce tu email y tu contraseña.");
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await apiRequest("/auth/login", "POST", { email, password });
      saveSession(response.data.token, response.data.user);
      window.location.href = getNextPage();
    } catch (error) {
      showFieldErrors(form, error);
      showAlert(message, error.message);
      submitButton.disabled = false;
    }
  });
});
