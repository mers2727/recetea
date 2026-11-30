# Documentación de la API de Recetea

La especificación completa está en formato **OpenAPI 3** en [`src/docs/openapi.yaml`](../src/docs/openapi.yaml). Con la aplicación arrancada se puede consultar y probar desde **Swagger UI** en `http://localhost:3000/api-docs`.

## Convenciones

- **URL base:** `http://localhost:3000/api/v1` (API versionada en la URL).
- **Recursos en plural** y verbos HTTP estándar: `GET` (leer), `POST` (crear), `PUT` (reemplazar), `PATCH` (modificar en parte), `DELETE` (eliminar).
- **Recursos anidados:** las reseñas de una receta son `/recipes/:id/reviews`.
- **Formato JSON** en las peticiones (`Content-Type: application/json`) y en las respuestas.

### Autenticación

`POST /auth/register` y `POST /auth/login` devuelven un **token JWT** (válido 2 horas). Las rutas protegidas lo necesitan en la cabecera:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Formato de las respuestas

Respuesta correcta:

```json
{ "data": { }, "message": "Receta publicada" }
```

Listados paginados:

```json
{
  "data": [ ],
  "pagination": { "page": 1, "limit": 12, "total": 14, "pages": 2 }
}
```

Error (siempre con el mismo formato):

```json
{
  "error": {
    "code": 400,
    "message": "Los datos enviados no son válidos",
    "details": [{ "field": "email", "message": "Introduce un email válido" }]
  }
}
```

### Códigos de estado

| Código | Significado en la API |
| --- | --- |
| 200 OK | Petición correcta |
| 201 Created | Recurso creado (registro, receta, reseña) |
| 204 No Content | Recurso eliminado |
| 400 Bad Request | Datos no válidos (ver `details`) o identificador mal formado |
| 401 Unauthorized | Falta el token, no es válido o ha caducado |
| 403 Forbidden | Sin permisos: no eres el autor ni administrador, o no tienes rol admin |
| 404 Not Found | El recurso no existe |
| 409 Conflict | Email ya registrado o receta ya valorada |
| 500 Internal Server Error | Error inesperado (sin detalles internos en producción) |

---

## Autenticación

### `POST /auth/register`

```json
{ "name": "Ana López", "email": "ana@example.com", "password": "Secreta123" }
```

Respuesta `201`:

```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "_id": "674a...", "name": "Ana López", "email": "ana@example.com", "role": "user", "bio": "", "favorites": [] }
  },
  "message": "Cuenta creada correctamente"
}
```

Reglas: nombre de 2 a 50 caracteres, email válido y contraseña de 8 a 72 caracteres con al menos una letra y un número. Si se envía `role`, se ignora.

### `POST /auth/login`

```json
{ "email": "lucia@recetea.dev", "password": "Lucia1234!" }
```

Respuesta `200` con el mismo formato que el registro. Si el email o la contraseña no son correctos responde `401` con el mensaje genérico *"Email o contraseña incorrectos"*.

### `GET /auth/me` 🔒

Devuelve el usuario del token.

---

## Recetas

### `GET /recipes`

| Parámetro | Descripción |
| --- | --- |
| `q` | Texto a buscar en título, etiquetas o ingredientes (máx. 60 caracteres) |
| `category` | `entrante`, `principal`, `arroz`, `ensalada`, `sopa`, `postre`, `desayuno`, `bebida` |
| `difficulty` | `facil`, `media`, `dificil` |
| `maxTime` | Tiempo máximo en minutos |
| `author` | Id del autor |
| `sort` | `recent` (por defecto), `rating`, `quick` |
| `page`, `limit` | Paginación (límite máximo 50) |

```bash
curl "http://localhost:3000/api/v1/recipes?category=postre&sort=rating&limit=5"
```

### `GET /recipes/:id`

Detalle de la receta con el autor (`_id`, `name`, `bio`).

### `POST /recipes` 🔒

```json
{
  "title": "Hummus casero",
  "description": "Hummus cremoso de garbanzos con tahini y limón.",
  "ingredients": ["400 g de garbanzos cocidos", "2 cucharadas de tahini", "1 limón"],
  "steps": ["Triturar todo con un chorrito de agua hasta que quede cremoso."],
  "prepTime": 10,
  "servings": 4,
  "difficulty": "facil",
  "category": "entrante",
  "tags": ["vegano", "rápido"],
  "imageUrl": "https://ejemplo.com/hummus.jpg"
}
```

Respuesta `201` con la receta creada. El autor es siempre el usuario del token. `ratingAvg` y `ratingCount` no se pueden fijar desde el cliente.

### `PUT /recipes/:id` 🔒 (autor o admin)

Mismo cuerpo que la creación. `403` si no eres el autor ni administrador.

### `DELETE /recipes/:id` 🔒 (autor o admin)

Respuesta `204`. También se borran sus reseñas y se quita de los favoritos de todos los usuarios.

### `POST /recipes/:id/favorite` · `DELETE /recipes/:id/favorite` 🔒

Añade o quita la receta de las favoritas del usuario.

---

## Reseñas

### `GET /recipes/:id/reviews`

Lista de reseñas de la receta (más recientes primero) con el nombre de su autor.

### `POST /recipes/:id/reviews` 🔒

```json
{ "rating": 5, "comment": "¡Buenísima!" }
```

- `rating`: entero de 1 a 5 (obligatorio). `comment`: hasta 500 caracteres.
- `403` si intentas valorar tu propia receta y `409` si ya la habías valorado.
- Tras crearla se recalculan `ratingAvg` y `ratingCount` de la receta.

### `DELETE /reviews/:id` 🔒 (autor de la reseña o admin)

Respuesta `204` y se recalcula la media de la receta.

---

## Usuarios

| Método | Ruta | Cuerpo | Descripción |
| --- | --- | --- | --- |
| GET | `/users/:id` | — | Perfil público (sin email) y estadísticas: `recipes`, `reviewsReceived`, `avgRating` |
| PATCH | `/users/me` 🔒 | `{ "name": "...", "bio": "..." }` | Editar nombre y biografía |
| PUT | `/users/me/password` 🔒 | `{ "currentPassword": "...", "newPassword": "..." }` | Cambiar contraseña (verifica la actual) |
| DELETE | `/users/me` 🔒 | `{ "password": "..." }` | Eliminar la cuenta con sus recetas y reseñas |
| GET | `/users/me/favorites` 🔒 | — | Recetas favoritas |

---

## Administración (rol `admin`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/admin/stats` | Totales (usuarios, admins, recetas, reseñas), recetas por categoría y top 5 mejor valoradas |
| GET | `/admin/users?q=&page=` | Usuarios con su número de recetas. `q` busca por nombre o email |
| PATCH | `/admin/users/:id/role` | Cuerpo `{ "role": "admin" }` o `{ "role": "user" }`. No se puede cambiar el rol propio |
| DELETE | `/admin/users/:id` | Elimina al usuario y todo su contenido. No se puede eliminar la cuenta propia |

Un usuario sin rol admin recibe `403` en todas estas rutas y uno sin token, `401`.

---

## Sistema

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/health` | `{ "data": { "status": "ok", "database": "up" } }`. Lo usa el `HEALTHCHECK` de Docker |
| GET | `/meta` | Categorías y dificultades con sus etiquetas |
