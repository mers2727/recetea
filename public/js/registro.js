// =========================================================
// registro.js · Alta de usuarios
// =========================================================

document.addEventListener("DOMContentLoaded", async () => {
  await initPage("");

  if (getCurrentUser()) {
    window.location.href = "/";
    return;
  }

  const form = document.getElementById("register-form");
  const message = document.getElementById("form-message");
  const submitButton = document.getElementById("submit-button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    message.innerHTML = "";

    const data = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value,
    };

    // Validación en el cliente: mensajes junto a cada campo
    const errors = [];
    if (data.name.length < 2) {
      errors.push({ field: "name", message: "El nombre debe tener al menos 2 caracteres" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push({ field: "email", message: "Introduce un email válido" });
    }
    if (data.password.length < 8 || !/[A-Za-z]/.test(data.password) || !/[0-9]/.test(data.password)) {
      errors.push({ field: "password", message: "Mínimo 8 caracteres, con al menos una letra y un número" });
    }
    if (data.password !== document.getElementById("password-confirm").value) {
      errors.push({ field: "passwordConfirm", message: "Las contraseñas no coinciden" });
    }
    if (errors.length > 0) {
      showFieldErrors(form, { details: errors });
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await apiRequest("/auth/register", "POST", data);
      saveSession(response.data.token, response.data.user);
      window.location.href = "/";
    } catch (error) {
      showFieldErrors(form, error);
      showAlert(message, error.message);
      submitButton.disabled = false;
    }
  });
});
