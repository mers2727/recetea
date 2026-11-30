// =========================================================
// editor.js · Crear y editar recetas
// =========================================================

const editId = getUrlParam("id"); // si existe, se está editando una receta

document.addEventListener("DOMContentLoaded", async () => {
  const user = await initPage("");
  if (!requireLogin()) return;

  const form = document.getElementById("recipe-form");
  const message = document.getElementById("form-message");

  try {
    const meta = await getMeta();
    fillSelect("category", meta.categories);
    fillSelect("difficulty", meta.difficulties);
  } catch (error) {
    showAlert(message, error.message);
    return;
  }

  if (editId) {
    // Modo edición: se cargan los datos actuales de la receta
    try {
      const response = await apiRequest(`/recipes/${editId}`);
      const recipe = response.data;

      if (user.role !== "admin" && recipe.author._id !== user._id) {
        showAlert(message, "Solo el autor de la receta o un administrador pueden editarla.");
        return;
      }

      document.title = "Editar receta · Recetea";
      document.getElementById("editor-title").textContent = "Editar receta";
      document.getElementById("submit-button").textContent = "Guardar cambios";
      document.getElementById("cancel-link").href = `/receta.html?id=${editId}`;
      fillForm(recipe);
    } catch (error) {
      showAlert(message, error.message);
      return;
    }
  } else {
    addListItem("ingredients-list", "");
    addListItem("ingredients-list", "");
    addListItem("steps-list", "");
  }

  form.classList.remove("hidden");

  document.getElementById("add-ingredient").addEventListener("click", () => addListItem("ingredients-list", "", true));
  document.getElementById("add-step").addEventListener("click", () => addListItem("steps-list", "", true));
  form.addEventListener("submit", saveRecipe);
});

function fillSelect(id, options) {
  const select = document.getElementById(id);
  select.innerHTML = `<option value="">Elige una opción</option>`;
  for (const item of options) {
    const option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label;
    select.appendChild(option);
  }
}

function fillForm(recipe) {
  document.getElementById("title").value = recipe.title;
  document.getElementById("description").value = recipe.description;
  document.getElementById("category").value = recipe.category;
  document.getElementById("difficulty").value = recipe.difficulty;
  document.getElementById("prepTime").value = recipe.prepTime;
  document.getElementById("servings").value = recipe.servings;
  document.getElementById("tags").value = recipe.tags.join(", ");
  document.getElementById("imageUrl").value = recipe.imageUrl || "";
  recipe.ingredients.forEach((ingredient) => addListItem("ingredients-list", ingredient));
  recipe.steps.forEach((step) => addListItem("steps-list", step));
}

// Añade una fila (campo + botón de quitar) a la lista de ingredientes o de pasos
function addListItem(listId, value, focus = false) {
  const list = document.getElementById(listId);
  const isStep = listId === "steps-list";

  const row = document.createElement("div");
  row.className = "list-editor-item";

  const field = document.createElement(isStep ? "textarea" : "input");
  field.value = value;
  field.maxLength = isStep ? 1000 : 150;
  field.placeholder = isStep ? "Describe este paso…" : "Ej. 200 g de harina";
  field.setAttribute("aria-label", isStep ? "Paso" : "Ingrediente");
  if (!isStep) field.type = "text";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-item";
  removeButton.textContent = "×";
  removeButton.setAttribute("aria-label", "Quitar");
  removeButton.addEventListener("click", () => {
    row.remove();
    if (isStep) renumberSteps();
  });

  if (isStep) {
    const number = document.createElement("span");
    number.className = "step-number";
    row.appendChild(number);
  }
  row.appendChild(field);
  row.appendChild(removeButton);
  list.appendChild(row);

  if (isStep) renumberSteps();
  if (focus) field.focus();
}

function renumberSteps() {
  document.querySelectorAll("#steps-list .step-number").forEach((number, index) => {
    number.textContent = `${index + 1}.`;
  });
}

// Devuelve los valores no vacíos de una lista dinámica
function getListValues(listId) {
  const fields = document.querySelectorAll(`#${listId} input, #${listId} textarea`);
  return Array.from(fields)
    .map((field) => field.value.trim())
    .filter((value) => value !== "");
}

async function saveRecipe(event) {
  event.preventDefault();
  const form = event.target;
  const message = document.getElementById("form-message");
  clearFieldErrors(form);
  message.innerHTML = "";

  const recipe = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    category: document.getElementById("category").value,
    difficulty: document.getElementById("difficulty").value,
    prepTime: Number(document.getElementById("prepTime").value),
    servings: Number(document.getElementById("servings").value),
    imageUrl: document.getElementById("imageUrl").value.trim(),
    tags: document
      .getElementById("tags")
      .value.split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag !== ""),
    ingredients: getListValues("ingredients-list"),
    steps: getListValues("steps-list"),
  };

  // Validación básica en el cliente
  const errors = [];
  if (recipe.title.length < 3) errors.push({ field: "title", message: "El título debe tener al menos 3 caracteres" });
  if (recipe.description.length < 10) errors.push({ field: "description", message: "La descripción debe tener al menos 10 caracteres" });
  if (!recipe.category) errors.push({ field: "category", message: "Elige una categoría" });
  if (!recipe.difficulty) errors.push({ field: "difficulty", message: "Elige la dificultad" });
  if (!recipe.prepTime || recipe.prepTime < 1) errors.push({ field: "prepTime", message: "Indica los minutos de preparación" });
  if (!recipe.servings || recipe.servings < 1) errors.push({ field: "servings", message: "Indica el número de raciones" });
  if (recipe.ingredients.length === 0) errors.push({ field: "ingredients", message: "Añade al menos un ingrediente" });
  if (recipe.steps.length === 0) errors.push({ field: "steps", message: "Añade al menos un paso" });
  if (errors.length > 0) {
    showFieldErrors(form, { details: errors });
    showAlert(message, "Revisa los campos marcados.");
    window.scrollTo(0, 0);
    return;
  }

  const submitButton = document.getElementById("submit-button");
  submitButton.disabled = true;
  try {
    const response = editId
      ? await apiRequest(`/recipes/${editId}`, "PUT", recipe)
      : await apiRequest("/recipes", "POST", recipe);
    window.location.href = `/receta.html?id=${response.data._id}`;
  } catch (error) {
    showFieldErrors(form, error);
    showAlert(message, error.message);
    submitButton.disabled = false;
    window.scrollTo(0, 0);
  }
}
