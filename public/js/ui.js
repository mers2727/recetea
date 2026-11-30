// =========================================================
// ui.js · Funciones de interfaz compartidas por todas las páginas
// =========================================================

const CATEGORY_EMOJI = {
  entrante: "🍤",
  principal: "🍲",
  arroz: "🥘",
  ensalada: "🥗",
  sopa: "🥣",
  postre: "🍰",
  desayuno: "🥐",
  bebida: "🍹",
};

// ----- Seguridad: escapar el texto antes de insertarlo con innerHTML (prevención de XSS) -----
function escapeHtml(text) {
  if (text === undefined || text === null) return "";
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Lee un parámetro de la URL actual (ej. receta.html?id=123)
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// ----- Formato -----

function labelFor(list, value) {
  const item = list.find((element) => element.value === value);
  return item ? item.label : value;
}

function formatTime(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} h ${rest} min` : `${hours} h`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

function starsText(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function initials(name) {
  return name
    .split(" ")
    .filter((part) => part.length > 0)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// ----- Cabecera y pie (comunes a todas las páginas) -----

function renderHeader(activePage) {
  const user = getCurrentUser();
  const header = document.getElementById("site-header");

  let links = `<a href="/" class="${activePage === "explorar" ? "active" : ""}">Explorar</a>`;
  if (user) {
    links += `
      <a href="/perfil.html" class="${activePage === "perfil" ? "active" : ""}">Mi perfil</a>
      ${user.role === "admin" ? `<a href="/admin.html" class="${activePage === "admin" ? "active" : ""}">Administración</a>` : ""}
      <span class="nav-user">Hola, ${escapeHtml(user.name.split(" ")[0])}</span>
      <button type="button" id="logout-button">Cerrar sesión</button>
      <a href="/editor.html" class="nav-cta">+ Nueva receta</a>`;
  } else {
    links += `
      <a href="/login.html" class="${activePage === "login" ? "active" : ""}">Iniciar sesión</a>
      <a href="/registro.html" class="nav-cta">Crear cuenta</a>`;
  }

  header.innerHTML = `
    <div class="container header-inner">
      <a href="/" class="logo">Rece<span>tea</span></a>
      <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Abrir menú" aria-expanded="false">☰</button>
      <nav class="main-nav" id="main-nav" aria-label="Navegación principal">${links}</nav>
    </div>`;

  // Menú hamburguesa en móvil
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
  });

  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      clearSession();
      window.location.href = "/";
    });
  }
}

function renderFooter() {
  document.getElementById("site-footer").innerHTML = `
    <div class="container footer-inner">
      <span>Recetea · Programación de Servidores Web · CUNEF</span>
      <a href="/api-docs" target="_blank">Documentación de la API</a>
    </div>`;
}

// Prepara la página: pinta cabecera y pie y comprueba que la sesión guardada sigue siendo válida
async function initPage(activePage) {
  renderHeader(activePage);
  renderFooter();

  if (getToken()) {
    try {
      const response = await apiRequest("/auth/me");
      saveUser(response.data); // por si ha cambiado el nombre o el rol
    } catch (error) {
      if (error.status === 401) clearSession();
    }
    renderHeader(activePage);
  }
  return getCurrentUser();
}

// Redirige al login si no hay sesión (volviendo después a la página actual)
function requireLogin() {
  if (!getToken()) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login.html?next=${next}`;
    return false;
  }
  return true;
}

// ----- Mensajes -----

function showAlert(container, message, type = "error") {
  container.innerHTML = `<div class="alert alert-${type}" role="alert">${escapeHtml(message)}</div>`;
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = type === "error" ? "toast toast-error" : "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// Muestra los errores de validación de la API junto a cada campo del formulario
function showFieldErrors(form, error) {
  clearFieldErrors(form);
  for (const detail of error.details || []) {
    const fieldName = detail.field.split("[")[0]; // "ingredients[0]" → "ingredients"
    const errorElement = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (errorElement && !errorElement.textContent) {
      errorElement.textContent = detail.message;
    }
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (input) input.classList.add("invalid");
  }
}

function clearFieldErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach((element) => (element.textContent = ""));
  form.querySelectorAll(".invalid").forEach((element) => element.classList.remove("invalid"));
}

// Ventana de confirmación propia (devuelve una promesa que se resuelve con true o false)
function confirmAction(title, message, confirmText = "Eliminar") {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h3 id="modal-title">${escapeHtml(title)}</h3>
        <p class="muted">${escapeHtml(message)}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-answer="no">Cancelar</button>
          <button type="button" class="btn btn-danger" data-answer="yes">${escapeHtml(confirmText)}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('[data-answer="no"]').focus();

    overlay.addEventListener("click", (event) => {
      const answer = event.target.dataset.answer;
      if (answer || event.target === overlay) {
        overlay.remove();
        resolve(answer === "yes");
      }
    });
  });
}

// ----- Componentes de recetas -----

function coverHtml(recipe, extraClass = "") {
  const emoji = CATEGORY_EMOJI[recipe.category] || "🍽️";
  const image = recipe.imageUrl && recipe.imageUrl.startsWith("https://")
    ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}">`
    : "";
  return `
    <div class="cover cover-${escapeHtml(recipe.category)} ${extraClass}">
      <span class="cover-emoji" aria-hidden="true">${emoji}</span>
      ${image}
    </div>`;
}

function ratingHtml(recipe) {
  if (!recipe.ratingCount) {
    return `<span class="rating-count">Sin valoraciones</span>`;
  }
  return `
    <span class="stars" aria-label="${recipe.ratingAvg} de 5">${starsText(recipe.ratingAvg)}</span>
    <span class="rating-count">${recipe.ratingAvg.toFixed(1)} (${recipe.ratingCount})</span>`;
}

function recipeCardHtml(recipe, meta) {
  const authorName = recipe.author ? recipe.author.name : "Usuario eliminado";
  return `
    <article class="card">
      <a class="card-link" href="/receta.html?id=${escapeHtml(recipe._id)}">
        ${coverHtml(recipe)}
        <div class="card-body">
          <span class="badge">${escapeHtml(labelFor(meta.categories, recipe.category))}</span>
          <h3 class="card-title">${escapeHtml(recipe.title)}</h3>
          <p class="card-meta">⏱ ${formatTime(recipe.prepTime)} · ${escapeHtml(labelFor(meta.difficulties, recipe.difficulty))} · ${recipe.servings} raciones</p>
          <div class="card-footer">
            <span>${ratingHtml(recipe)}</span>
            <span>por ${escapeHtml(authorName)}</span>
          </div>
        </div>
      </a>
    </article>`;
}

// Pinta una lista de recetas en un contenedor (o un mensaje si está vacía)
function renderRecipeGrid(container, recipes, meta, emptyMessage) {
  if (recipes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="emoji" aria-hidden="true">🍳</span>
        ${escapeHtml(emptyMessage)}
      </div>`;
    return;
  }
  container.innerHTML = `<div class="recipe-grid">${recipes.map((r) => recipeCardHtml(r, meta)).join("")}</div>`;

  // Si una imagen no carga, se quita y queda el fondo con el emoji de la categoría
  container.querySelectorAll(".cover img").forEach((img) => {
    img.addEventListener("error", () => img.remove());
  });
}

// Botones de paginación. onChange recibe el número de página elegido.
function renderPagination(container, pagination, onChange) {
  if (pagination.pages <= 1) {
    container.innerHTML = "";
    return;
  }

  let buttons = `<button type="button" data-page="${pagination.page - 1}" ${pagination.page === 1 ? "disabled" : ""}>‹ Anterior</button>`;
  for (let i = 1; i <= pagination.pages; i++) {
    buttons += `<button type="button" data-page="${i}" class="${i === pagination.page ? "active" : ""}">${i}</button>`;
  }
  buttons += `<button type="button" data-page="${pagination.page + 1}" ${pagination.page === pagination.pages ? "disabled" : ""}>Siguiente ›</button>`;

  container.innerHTML = `<nav class="pagination" aria-label="Paginación">${buttons}</nav>`;
  container.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => onChange(Number(button.dataset.page)));
  });
}
