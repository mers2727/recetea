// =========================================================
// index.js · Portada: búsqueda, filtros y listado de recetas
// =========================================================

// Estado de la búsqueda actual
const filters = {
  q: getUrlParam("q") || "",
  category: getUrlParam("category") || "",
  difficulty: "",
  maxTime: "",
  sort: "recent",
  page: 1,
};

let meta;

document.addEventListener("DOMContentLoaded", async () => {
  await initPage("explorar");

  try {
    meta = await getMeta();
  } catch (error) {
    showAlert(document.getElementById("recipes"), error.message);
    return;
  }

  fillSelects();
  renderChips();
  document.getElementById("search-input").value = filters.q;

  // Buscador
  document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    filters.q = document.getElementById("search-input").value.trim();
    filters.page = 1;
    loadRecipes();
  });

  // Cualquier cambio en los desplegables vuelve a cargar la lista
  document.getElementById("filters-form").addEventListener("change", (event) => {
    filters[event.target.name] = event.target.value;
    filters.page = 1;
    renderChips();
    loadRecipes();
  });

  loadRecipes();
});

function fillSelects() {
  const categorySelect = document.getElementById("filter-category");
  for (const category of meta.categories) {
    const option = document.createElement("option");
    option.value = category.value;
    option.textContent = category.label;
    categorySelect.appendChild(option);
  }
  categorySelect.value = filters.category;

  const difficultySelect = document.getElementById("filter-difficulty");
  for (const difficulty of meta.difficulties) {
    const option = document.createElement("option");
    option.value = difficulty.value;
    option.textContent = difficulty.label;
    difficultySelect.appendChild(option);
  }
}

// Accesos rápidos por categoría
function renderChips() {
  const container = document.getElementById("category-chips");
  const chips = [{ value: "", label: "Todas" }, ...meta.categories];

  container.innerHTML = chips
    .map(
      (c) => `<button type="button" class="chip ${filters.category === c.value ? "active" : ""}" data-category="${c.value}">
        ${c.value ? CATEGORY_EMOJI[c.value] + " " : ""}${escapeHtml(c.label)}
      </button>`
    )
    .join("");

  container.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      filters.category = chip.dataset.category;
      filters.page = 1;
      document.getElementById("filter-category").value = filters.category;
      renderChips();
      loadRecipes();
    });
  });
}

async function loadRecipes() {
  const container = document.getElementById("recipes");
  container.innerHTML = `<p class="loading">Cargando recetas…</p>`;

  // Solo se envían a la API los filtros con valor
  const params = new URLSearchParams();
  for (const key in filters) {
    if (filters[key] !== "") params.append(key, filters[key]);
  }

  try {
    const response = await apiRequest(`/recipes?${params.toString()}`);
    const { total } = response.pagination;

    document.getElementById("results-title").textContent = filters.q ? `Resultados para «${filters.q}»` : "Recetas";
    document.getElementById("results-count").textContent = `${total} ${total === 1 ? "receta" : "recetas"}`;

    renderRecipeGrid(container, response.data, meta, "No hay recetas que coincidan con tu búsqueda. Prueba con otros filtros.");
    renderPagination(document.getElementById("pagination"), response.pagination, (page) => {
      filters.page = page;
      loadRecipes();
      window.scrollTo(0, 0);
    });
  } catch (error) {
    showAlert(container, error.message);
  }
}
