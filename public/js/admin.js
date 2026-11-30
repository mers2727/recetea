// =========================================================
// admin.js · Panel de administración (solo rol admin)
// =========================================================

let currentUser;
let usersPage = 1;
let usersQuery = "";

document.addEventListener("DOMContentLoaded", async () => {
  currentUser = await initPage("admin");
  if (!requireLogin()) return;

  // El servidor protege igualmente las rutas /admin: esto solo evita mostrar un panel vacío
  if (currentUser.role !== "admin") {
    showAlert(document.getElementById("message"), "Esta sección es solo para administradores.");
    return;
  }

  document.getElementById("user-search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    usersQuery = document.getElementById("user-search").value.trim();
    usersPage = 1;
    loadUsers();
  });

  document.getElementById("admin").classList.remove("hidden");
  loadStats();
  loadUsers();
});

async function loadStats() {
  try {
    const { data } = await apiRequest("/admin/stats");

    document.getElementById("total-users").textContent = data.totals.users;
    document.getElementById("total-admins").textContent = data.totals.admins;
    document.getElementById("total-recipes").textContent = data.totals.recipes;
    document.getElementById("total-reviews").textContent = data.totals.reviews;

    // Barras horizontales: la anchura de cada barra es proporcional al máximo
    const max = Math.max(...data.byCategory.map((c) => c.count), 1);
    const bars = document.getElementById("category-bars");
    bars.innerHTML = data.byCategory
      .map(
        (c) => `
        <div class="bar-row">
          <span>${CATEGORY_EMOJI[c.category] || ""} ${escapeHtml(c.label)}</span>
          <div class="bar-track"><div class="bar-fill" data-width="${Math.round((c.count / max) * 100)}"></div></div>
          <strong>${c.count}</strong>
        </div>`
      )
      .join("");
    bars.querySelectorAll(".bar-fill").forEach((bar) => {
      bar.style.width = `${bar.dataset.width}%`;
    });

    const top = document.getElementById("top-recipes");
    top.innerHTML =
      data.topRecipes
        .map(
          (r) => `<li><a href="/receta.html?id=${escapeHtml(r._id)}">${escapeHtml(r.title)}</a>
            <span class="stars">★</span> ${r.ratingAvg.toFixed(1)} <span class="muted">(${r.ratingCount})</span></li>`
        )
        .join("") || `<li class="muted">Todavía no hay valoraciones.</li>`;
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function loadUsers() {
  const body = document.getElementById("users-body");
  body.innerHTML = `<tr><td colspan="6" class="muted">Cargando…</td></tr>`;

  try {
    const query = `?page=${usersPage}&q=${encodeURIComponent(usersQuery)}`;
    const response = await apiRequest(`/admin/users${query}`);

    if (response.data.length === 0) {
      body.innerHTML = `<tr><td colspan="6" class="muted">No se han encontrado usuarios.</td></tr>`;
    } else {
      body.innerHTML = response.data.map(userRowHtml).join("");
    }

    body.querySelectorAll("select[data-user-id]").forEach((select) => {
      select.addEventListener("change", () => changeRole(select));
    });
    body.querySelectorAll("button[data-user-id]").forEach((button) => {
      button.addEventListener("click", () => deleteUser(button.dataset.userId, button.dataset.userName));
    });

    renderPagination(document.getElementById("pagination"), response.pagination, (page) => {
      usersPage = page;
      loadUsers();
    });
  } catch (error) {
    body.innerHTML = "";
    showToast(error.message, "error");
  }
}

function userRowHtml(u) {
  const isMe = u._id === currentUser._id;
  return `
    <tr>
      <td><a href="/perfil.html?id=${escapeHtml(u._id)}">${escapeHtml(u.name)}</a>${isMe ? " <span class=\"muted\">(tú)</span>" : ""}</td>
      <td>${escapeHtml(u.email)}</td>
      <td>
        <select data-user-id="${escapeHtml(u._id)}" data-previous="${u.role}" aria-label="Rol de ${escapeHtml(u.name)}" ${isMe ? "disabled" : ""}>
          <option value="user" ${u.role === "user" ? "selected" : ""}>Usuario</option>
          <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
        </select>
      </td>
      <td>${u.recipeCount}</td>
      <td>${new Date(u.createdAt).toLocaleDateString("es-ES")}</td>
      <td>${isMe ? "" : `<button type="button" class="btn btn-secondary btn-small" data-user-id="${escapeHtml(u._id)}" data-user-name="${escapeHtml(u.name)}">Eliminar</button>`}</td>
    </tr>`;
}

async function changeRole(select) {
  try {
    await apiRequest(`/admin/users/${select.dataset.userId}/role`, "PATCH", { role: select.value });
    select.dataset.previous = select.value;
    showToast("Rol actualizado");
    loadStats();
  } catch (error) {
    select.value = select.dataset.previous; // se deshace el cambio en la interfaz
    showToast(error.message, "error");
  }
}

async function deleteUser(userId, userName) {
  const confirmed = await confirmAction(
    `¿Eliminar a ${userName}?`,
    "Se borrarán su cuenta, sus recetas y sus valoraciones. Esta acción no se puede deshacer."
  );
  if (!confirmed) return;
  try {
    await apiRequest(`/admin/users/${userId}`, "DELETE");
    showToast("Usuario eliminado");
    loadStats();
    loadUsers();
  } catch (error) {
    showToast(error.message, "error");
  }
}
