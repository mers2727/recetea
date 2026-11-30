// Valores permitidos que comparten los modelos, los validadores y el frontend (GET /api/v1/meta)

export const CATEGORIES = [
  { value: "entrante", label: "Entrantes" },
  { value: "principal", label: "Platos principales" },
  { value: "arroz", label: "Arroces y pastas" },
  { value: "ensalada", label: "Ensaladas" },
  { value: "sopa", label: "Sopas y cremas" },
  { value: "postre", label: "Postres" },
  { value: "desayuno", label: "Desayunos" },
  { value: "bebida", label: "Bebidas" },
];

export const DIFFICULTIES = [
  { value: "facil", label: "Fácil" },
  { value: "media", label: "Media" },
  { value: "dificil", label: "Difícil" },
];

export const ROLES = ["user", "admin"];

export const CATEGORY_VALUES = CATEGORIES.map((c) => c.value);
export const DIFFICULTY_VALUES = DIFFICULTIES.map((d) => d.value);
