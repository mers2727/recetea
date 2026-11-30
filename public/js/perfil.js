// =========================================================
// perfil.js · Perfil público de un usuario y ajustes de la cuenta propia
// =========================================================

let user;
let meta;
let profileId;
let isOwnProfile = false;
let recipesPage = 1;

document.addEventListener("DOMContentLoaded", async () => {
  user = await initPage("perfil");

  // perfil.html?id=... muestra el perfil de otro usuario; sin id, el propio
  profileId = getUrlParam("id");
  if (!profileId) {
    if (!requireLogin()) return;
    profileId = user._id;
  }
  isOwnProfile = user !== null && user._id === profileId;

  try {
    meta = await getMeta();
    const response = await apiRequest(`/users/${profileId}`);
    renderProfile(response.data.user, response.data.stats);
  } catch (error) {
    showAlert(document.getElementById("message"), error.status === 404 ? "Este usuario no existe." : error.message);
    return;
  }

  if (isOwnProfile) {
    setupSettings();
    document.getElementById("own-actions").classList.remove("hidden");
    document.getElementById("favorites-tab").classList.remove("hidden");
  }

  // Pestañas: recetas publicadas / favoritas
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      if (tab.dataset.tab === "favorites") {
        loadFavorites();
      } else {
        recipesPage = 1;
        loadRecipes();
      }
    });
  });

  document.getElementById("profile").classList.remove("hidden");
  loadRecipes();
});

function renderProfile(profile, stats) {
  document.title = `${profile.name} · Recetea`;
  document.getElementById("profile-avatar").textContent = initials(profile.name);
  document.getElementById("profile-name").innerHTML =
    escapeHtml(profile.name) + (profile.role === "admin" ? ` <span class="badge badge-admin">Admin</span>` : "");
  document.getElementById("profile-bio").textContent = profile.bio || "Sin biografía.";
  document.getElementById("profile-since").textContent = `Miembro desde el ${formatDate(profile.createdAt)}`;
  document.getElementById("stat-recipes").textContent = stats.recipes;
  document.getElementById("stat-rating").textContent = stats.reviewsReceived > 0 ? stats.avgRating.toFixed(1) : "–";
  document.getElementById("stat-reviews").textContent = stats.reviewsReceived;
}

async function loadRecipes() {
  const container = document.getElementById("tab-content");
  container.innerHTML = `<p class="loading">Cargando…</p>`;
  try {
    const response = await apiRequest(`/recipes?author=${profileId}&page=${recipesPage}&limit=9`);
    const emptyMessage = isOwnProfile ? "Aún no has publicado ninguna receta." : "Este usuario aún no ha publicado recetas.";
    renderRecipeGrid(container, response.data, meta, emptyMessage);
    renderPagination(document.getElementById("pagination"), response.pagination, (page) => {
      recipesPage = page;
      loadRecipes();
    });
  } catch (error) {
    showAlert(container, error.message);
  }
}

async function loadFavorites() {
  const container = document.getElementById("tab-content");
  document.getElementById("pagination").innerHTML = "";
  container.innerHTML = `<p class="loading">Cargando…</p>`;
  try {
    const response = await apiRequest("/users/me/favorites");
    renderRecipeGrid(container, response.data, meta, "Todavía no tienes recetas favoritas. Pulsa «Guardar en favoritas» en cualquier receta.");
  } catch (error) {
    showAlert(container, error.message);
  }
}

// ----- Ajustes de la cuenta (solo perfil propio) -----

function setupSettings() {
  const settings = document.getElementById("settings");
  document.getElementById("toggle-settings").addEventListener("click", () => {
    settings.classList.toggle("hidden");
  });

  // Editar nombre y biografía
  const profileForm = document.getElementById("profile-form");
  document.getElementById("edit-name").value = user.name;
  document.getElementById("edit-bio").value = user.bio || "";

  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(profileForm);
    try {
      const response = await apiRequest("/users/me", "PATCH", {
        name: document.getElementById("edit-name").value.trim(),
        bio: document.getElementById("edit-bio").value.trim(),
      });
      saveUser(response.data);
      user = response.data;
      renderHeader("perfil");
      document.getElementById("profile-name").textContent = user.name;
      document.getElementById("profile-avatar").textContent = initials(user.name);
      document.getElementById("profile-bio").textContent = user.bio || "Sin biografía.";
      showToast("Perfil actualizado");
    } catch (error) {
      showFieldErrors(profileForm, error);
    }
  });

  // Cambiar contraseña
  const passwordForm = document.getElementById("password-form");
  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(passwordForm);
    try {
      await apiRequest("/users/me/password", "PUT", {
        currentPassword: document.getElementById("current-password").value,
        newPassword: document.getElementById("new-password").value,
      });
      passwordForm.reset();
      showToast("Contraseña actualizada");
    } catch (error) {
      showFieldErrors(passwordForm, error);
    }
  });

  // Eliminar la cuenta
  const deleteForm = document.getElementById("delete-form");
  deleteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors(deleteForm);
    const confirmed = await confirmAction(
      "¿Eliminar tu cuenta?",
      "Se borrarán tu cuenta, tus recetas y tus valoraciones de forma permanente.",
      "Eliminar cuenta"
    );
    if (!confirmed) return;
    try {
      await apiRequest("/users/me", "DELETE", { password: document.getElementById("delete-password").value });
      clearSession();
      window.location.href = "/";
    } catch (error) {
      showFieldErrors(deleteForm, error);
    }
  });
}
