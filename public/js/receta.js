// =========================================================
// receta.js · Detalle de una receta, favoritos y valoraciones
// =========================================================

const recipeId = getUrlParam("id");
let recipe;
let reviews = [];
let user;
let meta;

document.addEventListener("DOMContentLoaded", async () => {
  user = await initPage("");
  const message = document.getElementById("message");

  if (!recipeId) {
    showAlert(message, "No se ha indicado ninguna receta.");
    return;
  }

  try {
    meta = await getMeta();
    const recipeResponse = await apiRequest(`/recipes/${recipeId}`);
    const reviewsResponse = await apiRequest(`/recipes/${recipeId}/reviews`);
    recipe = recipeResponse.data;
    reviews = reviewsResponse.data;
  } catch (error) {
    showAlert(message, error.status === 404 ? "Esta receta no existe o ha sido eliminada." : error.message);
    return;
  }

  renderRecipe();
  renderReviews();
  setupActions();
  document.getElementById("recipe").classList.remove("hidden");
});

function isAuthor() {
  return user && recipe.author && recipe.author._id === user._id;
}

function renderRecipe() {
  document.title = `${recipe.title} · Recetea`;
  document.getElementById("recipe-cover").innerHTML = coverHtml(recipe, "cover-large");
  const coverImage = document.querySelector("#recipe-cover img");
  if (coverImage) coverImage.addEventListener("error", () => coverImage.remove());

  const category = document.getElementById("recipe-category");
  category.textContent = labelFor(meta.categories, recipe.category);
  category.href = `/?category=${encodeURIComponent(recipe.category)}`;

  document.getElementById("recipe-title").textContent = recipe.title;
  document.getElementById("recipe-description").textContent = recipe.description;
  document.getElementById("recipe-time").textContent = formatTime(recipe.prepTime);
  document.getElementById("recipe-servings").textContent = recipe.servings;
  document.getElementById("recipe-difficulty").textContent = labelFor(meta.difficulties, recipe.difficulty);
  document.getElementById("recipe-rating").innerHTML = ratingHtml(recipe);

  const author = document.getElementById("recipe-author");
  if (recipe.author) {
    author.innerHTML = `Publicada por <a href="/perfil.html?id=${escapeHtml(recipe.author._id)}">${escapeHtml(recipe.author.name)}</a> el ${formatDate(recipe.createdAt)}`;
  }

  document.getElementById("recipe-tags").innerHTML = recipe.tags
    .map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`)
    .join("");

  // Ingredientes con casilla para ir marcándolos mientras se cocina
  document.getElementById("recipe-ingredients").innerHTML = recipe.ingredients
    .map((ingredient) => `<li><label><input type="checkbox"><span>${escapeHtml(ingredient)}</span></label></li>`)
    .join("");
  document.querySelectorAll("#recipe-ingredients input").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      checkbox.nextElementSibling.classList.toggle("done", checkbox.checked);
    });
  });

  document.getElementById("recipe-steps").innerHTML = recipe.steps
    .map((step) => `<li>${escapeHtml(step)}</li>`)
    .join("");
}

function setupActions() {
  const favoriteButton = document.getElementById("favorite-button");
  updateFavoriteButton();

  favoriteButton.addEventListener("click", async () => {
    if (!requireLogin()) return;
    const isFavorite = favoriteButton.classList.contains("is-favorite");
    favoriteButton.disabled = true;
    try {
      await apiRequest(`/recipes/${recipeId}/favorite`, isFavorite ? "DELETE" : "POST");
      // Se actualiza la lista de favoritos guardada en el navegador
      user.favorites = isFavorite ? user.favorites.filter((id) => id !== recipeId) : [...user.favorites, recipeId];
      saveUser(user);
      updateFavoriteButton();
      showToast(isFavorite ? "Eliminada de tus favoritas" : "Guardada en tus favoritas");
    } catch (error) {
      showToast(error.message, "error");
    }
    favoriteButton.disabled = false;
  });

  // Editar y eliminar: solo el autor o un administrador
  if (isAuthor() || (user && user.role === "admin")) {
    const editButton = document.getElementById("edit-button");
    editButton.href = `/editor.html?id=${recipeId}`;
    editButton.classList.remove("hidden");

    const deleteButton = document.getElementById("delete-button");
    deleteButton.classList.remove("hidden");
    deleteButton.addEventListener("click", async () => {
      const confirmed = await confirmAction(
        "¿Eliminar esta receta?",
        "Se borrarán también todas sus valoraciones. Esta acción no se puede deshacer."
      );
      if (!confirmed) return;
      try {
        await apiRequest(`/recipes/${recipeId}`, "DELETE");
        window.location.href = "/perfil.html";
      } catch (error) {
        showToast(error.message, "error");
      }
    });
  }
}

function updateFavoriteButton() {
  const button = document.getElementById("favorite-button");
  const isFavorite = user && user.favorites.includes(recipeId);
  button.classList.toggle("is-favorite", Boolean(isFavorite));
  button.textContent = isFavorite ? "♥ En tus favoritas" : "♡ Guardar en favoritas";
}

// ----- Valoraciones -----

function renderReviews() {
  const summary = document.getElementById("reviews-summary");
  if (recipe.ratingCount > 0) {
    summary.innerHTML = `
      <span class="big-rating">${recipe.ratingAvg.toFixed(1)}</span>
      <div>
        <div class="stars">${starsText(recipe.ratingAvg)}</div>
        <span class="muted">${recipe.ratingCount} ${recipe.ratingCount === 1 ? "valoración" : "valoraciones"}</span>
      </div>`;
  } else {
    summary.innerHTML = `<span class="muted">Todavía nadie ha valorado esta receta.</span>`;
  }

  const list = document.getElementById("reviews-list");
  list.innerHTML = reviews
    .map((review) => {
      const canDelete = user && (user.role === "admin" || (review.user && review.user._id === user._id));
      return `
        <div class="review">
          <div class="review-header">
            <span>
              <span class="review-author">${escapeHtml(review.user ? review.user.name : "Usuario")}</span>
              <span class="stars">${starsText(review.rating)}</span>
            </span>
            <span class="muted">
              ${formatDate(review.createdAt)}
              ${canDelete ? `<button type="button" class="btn btn-secondary btn-small" data-review-id="${escapeHtml(review._id)}">Eliminar</button>` : ""}
            </span>
          </div>
          ${review.comment ? `<p>${escapeHtml(review.comment)}</p>` : ""}
        </div>`;
    })
    .join("");

  list.querySelectorAll("[data-review-id]").forEach((button) => {
    button.addEventListener("click", () => deleteReview(button.dataset.reviewId));
  });

  renderReviewForm();
}

function renderReviewForm() {
  const area = document.getElementById("review-form-area");

  if (!user) {
    area.innerHTML = `<div class="alert alert-info"><a href="/login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}">Inicia sesión</a> para valorar esta receta.</div>`;
    return;
  }
  if (isAuthor()) {
    area.innerHTML = "";
    return;
  }
  if (reviews.some((review) => review.user && review.user._id === user._id)) {
    area.innerHTML = `<div class="alert alert-success">Ya has valorado esta receta. ¡Gracias!</div>`;
    return;
  }

  area.innerHTML = `
    <form class="form-card" id="review-form" novalidate>
      <h3>Deja tu valoración</h3>
      <div class="star-input" id="star-input" role="radiogroup" aria-label="Puntuación">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-value="${n}" aria-label="${n} de 5">★</button>`).join("")}
      </div>
      <input type="hidden" name="rating" id="rating-value">
      <span class="field-error" data-error-for="rating"></span>
      <div class="field">
        <label for="review-comment">Comentario <span class="hint">(opcional)</span></label>
        <textarea id="review-comment" name="comment" maxlength="500" placeholder="¿Qué tal te ha salido?"></textarea>
        <span class="field-error" data-error-for="comment"></span>
      </div>
      <button type="submit" class="btn btn-primary">Publicar valoración</button>
    </form>`;

  // Selección de estrellas
  const stars = document.querySelectorAll("#star-input button");
  stars.forEach((star) => {
    star.addEventListener("click", () => {
      const value = Number(star.dataset.value);
      document.getElementById("rating-value").value = value;
      stars.forEach((s) => s.classList.toggle("active", Number(s.dataset.value) <= value));
    });
  });

  document.getElementById("review-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const rating = Number(document.getElementById("rating-value").value);

    if (!rating) {
      form.querySelector('[data-error-for="rating"]').textContent = "Elige una puntuación de 1 a 5 estrellas";
      return;
    }

    try {
      const response = await apiRequest(`/recipes/${recipeId}/reviews`, "POST", {
        rating,
        comment: document.getElementById("review-comment").value.trim(),
      });
      reviews.unshift(response.data);
      await refreshRecipeRating();
      showToast("¡Gracias por tu valoración!");
    } catch (error) {
      showFieldErrors(form, error);
      if (!error.details.length) showToast(error.message, "error");
    }
  });
}

async function deleteReview(reviewId) {
  const confirmed = await confirmAction("¿Eliminar la valoración?", "Esta acción no se puede deshacer.");
  if (!confirmed) return;
  try {
    await apiRequest(`/reviews/${reviewId}`, "DELETE");
    reviews = reviews.filter((review) => review._id !== reviewId);
    await refreshRecipeRating();
    showToast("Valoración eliminada");
  } catch (error) {
    showToast(error.message, "error");
  }
}

// Vuelve a pedir la receta para mostrar la media actualizada
async function refreshRecipeRating() {
  const response = await apiRequest(`/recipes/${recipeId}`);
  recipe = response.data;
  document.getElementById("recipe-rating").innerHTML = ratingHtml(recipe);
  renderReviews();
}
