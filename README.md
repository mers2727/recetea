# 🍳 Recetea

Plataforma web para **compartir recetas de cocina**. Los usuarios publican sus recetas, las buscan y filtran, las valoran con estrellas y comentarios y guardan sus favoritas. Un panel de administración permite gestionar usuarios y ver estadísticas.

Trabajo en grupo de la asignatura **Programación de Servidores Web** (CUNEF, curso 2026-27).

| Miembro | Rol principal |
| --- | --- |
| Víctor Hernández Enciso | Backend: API, modelos y seguridad |
| Joaquín Álvarez Julia | Frontend: páginas, estilos y JavaScript |
| Mikel Echarri Richard | Base de datos, Docker y documentación |

---

## Funcionalidades

- **Registro e inicio de sesión** con contraseñas cifradas (bcrypt) y token JWT.
- **CRUD de recetas**: título, descripción, ingredientes, pasos, tiempo, raciones, dificultad, categoría, etiquetas e imagen opcional.
- **Búsqueda y filtros**: texto (título, etiquetas o ingredientes), categoría, dificultad y tiempo máximo; ordenación y paginación.
- **Valoraciones** de 1 a 5 estrellas con comentario. La media se recalcula automáticamente.
- **Favoritos** y **perfil** de usuario con estadísticas (recetas, nota media, valoraciones recibidas).
- **Gestión de la cuenta**: editar perfil, cambiar contraseña y eliminar la cuenta con todo su contenido.
- **Panel de administración**: estadísticas, búsqueda de usuarios, cambio de rol y borrado de usuarios.
- **Diseño responsive** (mobile-first) con menú hamburguesa en móvil.

## Tecnologías

| Capa | Tecnologías | Tema del curso |
| --- | --- | --- |
| Frontend | HTML5, CSS3 (Flexbox, Grid, media queries), JavaScript, Fetch API, `localStorage` | Tema 2 · Tema 3 (AJAX) |
| Backend | Node.js, Express 5, arquitectura MVC, `express-validator`, `cors`, `morgan` | Tema 3 |
| API | REST versionada (`/api/v1`), OpenAPI 3 + Swagger UI (`swagger-ui-express`, `yamljs`) | Tema 4 |
| Persistencia | MongoDB + Mongoose (ODM), `dotenv` | Tema 5 |
| Seguridad | `bcrypt`, `jsonwebtoken` (JWT Bearer), RBAC + control por propiedad, `helmet` | Tema 6 |
| Despliegue | Docker, Docker Compose, GitHub Actions | Tema 7 · Tema 1 |
| Equipo | Git, GitHub, Gitflow | Tema 1 |

## Estructura del proyecto

```
recetea/
├── src/
│   ├── app.js                 # Configuración de Express (middlewares, rutas, errores)
│   ├── server.js              # Arranque: conexión a MongoDB y app.listen
│   ├── config/                # Variables de entorno y conexión a la base de datos
│   ├── models/                # Modelos de Mongoose (User, Recipe, Review)   → M
│   ├── controllers/           # Lógica de cada endpoint                     → C
│   ├── routes/                # Definición de rutas con express.Router
│   ├── middlewares/           # Autenticación, autorización, validación y errores
│   ├── validators/            # Reglas de express-validator
│   ├── services/              # Lógica compartida (media de valoraciones, borrados en cascada)
│   ├── seed/                  # Datos de demostración
│   └── docs/openapi.yaml      # Especificación OpenAPI de la API
├── public/                    # Frontend (la "Vista"): HTML, CSS y JS        → V
│   ├── css/styles.css
│   └── js/                    # api.js y ui.js comunes + un script por página
├── scripts/seed.js            # npm run seed
├── docs/                      # Informe técnico, presentación y documentación de la API
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

---

## Instalación y puesta en marcha

### Opción A · Docker Compose (recomendada)

Requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/mers2727/recetea.git
cd recetea
cp .env.example .env        # en Windows (PowerShell): copy .env.example .env
# Edita .env y cambia al menos JWT_SECRET y MONGO_PASSWORD
docker compose up -d --build
```

Abre **http://localhost:3000**. La primera vez se cargan automáticamente los datos de demostración.

```bash
docker compose ps              # estado de los contenedores (app debe aparecer "healthy")
docker compose logs -f app     # logs de la aplicación
docker compose down            # parar (los datos se conservan en el volumen mongo-data)
docker compose down -v         # parar y borrar los datos
```

### Opción B · Node.js en local + MongoDB Atlas

Requisitos: Node.js 20 o superior (`nvm install --lts`) y una base de datos MongoDB (por ejemplo, un clúster gratuito de [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
npm install
cp .env.example .env
# En .env: DATABASE_URL con la URL de conexión de Atlas y un JWT_SECRET propio
npm run dev        # arranca con recarga automática (node --watch)
```

Otros scripts:

| Comando | Descripción |
| --- | --- |
| `npm start` | Arranca el servidor en modo normal |
| `npm run dev` | Arranca el servidor y lo reinicia al guardar cambios |
| `npm run seed` | Carga los datos de demo si la base de datos está vacía |
| `npm run seed:reset` | Borra todo y vuelve a cargar los datos de demo |

### Variables de entorno

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | `development` o `production` | `development` |
| `DATABASE_URL` | URL de conexión a MongoDB | `mongodb+srv://...` |
| `JWT_SECRET` | Secreto para firmar los tokens (**obligatorio**) | cadena aleatoria larga |
| `JWT_EXPIRES_IN` | Duración del token | `2h` |
| `SALT_ROUNDS` | Rondas de bcrypt | `12` |
| `CORS_ORIGIN` | Origen permitido por CORS | `http://localhost:3000` |
| `SEED_DEMO_DATA` | Cargar datos de demo al arrancar si la BD está vacía | `true` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciales del administrador de demo | `admin@recetea.dev` |
| `MONGO_USER` / `MONGO_PASSWORD` | Credenciales del contenedor de MongoDB (Docker) | `recetea` |

### Usuarios de demostración

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | `admin@recetea.dev` | `Admin1234!` |
| Usuario | `lucia@recetea.dev` | `Lucia1234!` |
| Usuario | `carlos@recetea.dev` | `Carlos1234!` |
| Usuario | `marta@recetea.dev` | `Marta1234!` |

> En un despliegue real hay que cambiar `ADMIN_PASSWORD` o desactivar `SEED_DEMO_DATA`.

---

## Uso

| Página | Descripción |
| --- | --- |
| `/` | Explorar recetas: buscador, filtros, categorías y paginación |
| `/receta.html?id=…` | Detalle: ingredientes, pasos, favoritos y valoraciones |
| `/registro.html` · `/login.html` | Crear cuenta e iniciar sesión |
| `/editor.html` | Publicar una receta (`?id=…` para editarla) |
| `/perfil.html` | Mi perfil: recetas, favoritas y ajustes de la cuenta |
| `/admin.html` | Panel de administración (solo rol admin) |
| `/api-docs` | Documentación interactiva de la API (Swagger UI) |

## API REST

Base: `http://localhost:3000/api/v1`. Documentación completa e interactiva en **`/api-docs`** y en [`docs/API.md`](docs/API.md).

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/health` | Público | Estado del servicio |
| GET | `/meta` | Público | Categorías y dificultades |
| POST | `/auth/register` | Público | Crear cuenta → token |
| POST | `/auth/login` | Público | Iniciar sesión → token |
| GET | `/auth/me` | Usuario | Usuario autenticado |
| GET | `/recipes` | Público | Listar/buscar (`q`, `category`, `difficulty`, `maxTime`, `author`, `sort`, `page`, `limit`) |
| GET | `/recipes/:id` | Público | Detalle de una receta |
| POST | `/recipes` | Usuario | Crear receta |
| PUT | `/recipes/:id` | Autor o admin | Editar receta |
| DELETE | `/recipes/:id` | Autor o admin | Borrar receta (y sus reseñas) |
| POST / DELETE | `/recipes/:id/favorite` | Usuario | Añadir / quitar de favoritas |
| GET | `/recipes/:id/reviews` | Público | Reseñas de una receta |
| POST | `/recipes/:id/reviews` | Usuario | Valorar (una vez, no la propia) |
| DELETE | `/reviews/:id` | Autor o admin | Borrar reseña |
| GET | `/users/:id` | Público | Perfil público y estadísticas |
| PATCH | `/users/me` | Usuario | Editar perfil |
| PUT | `/users/me/password` | Usuario | Cambiar contraseña |
| DELETE | `/users/me` | Usuario | Eliminar la cuenta |
| GET | `/users/me/favorites` | Usuario | Mis favoritas |
| GET | `/admin/stats` | Admin | Estadísticas |
| GET | `/admin/users` | Admin | Listar usuarios |
| PATCH | `/admin/users/:id/role` | Admin | Cambiar rol |
| DELETE | `/admin/users/:id` | Admin | Eliminar usuario |

Ejemplo con cURL:

```bash
# Iniciar sesión y copiar el token de la respuesta
curl -X POST -H "Content-Type: application/json" \
  -d '{"email":"lucia@recetea.dev","password":"Lucia1234!"}' \
  http://localhost:3000/api/v1/auth/login

# Usar el token en una ruta protegida
curl -H "Authorization: Bearer TOKEN" http://localhost:3000/api/v1/users/me/favorites
```

## Seguridad

- Contraseñas con **bcrypt** (12 rondas, salt único por usuario); nunca se devuelven en las respuestas.
- Autenticación con **JWT** firmado y con caducidad, enviado en la cabecera `Authorization: Bearer`.
- Autorización por **roles (RBAC)** en las rutas `/admin` y **por propiedad** en recetas y reseñas.
- **Validación** de todas las entradas con `express-validator` (tipos, longitudes, valores permitidos). Así también se evita la inyección de operadores de MongoDB.
- Cabeceras de seguridad con **helmet** (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options…).
- **Prevención de XSS** en el frontend: todo el texto de usuario se escapa antes de insertarlo en la página.
- **CORS** restringido al origen configurado y límite de tamaño en el cuerpo de las peticiones.
- Errores con formato homogéneo y **sin trazas internas** en producción.
- Secretos en variables de entorno (`.env` fuera del repositorio) y contenedor ejecutado con **usuario sin privilegios**.

Más detalle en el informe técnico (`docs/informe-tecnico.pdf`).

## Trabajo en equipo

Seguimos **Gitflow**: `main` (versión estable), `develop` (integración) y ramas `feature/...` que se integran mediante pull requests revisadas por otro miembro. Las normas están en [`CONTRIBUTING.md`](CONTRIBUTING.md). GitHub Actions comprueba en cada pull request que el proyecto instala y arranca con Docker.

## Licencia

MIT
