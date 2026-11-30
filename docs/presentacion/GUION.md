# Guion de la presentación (15 minutos)

Diapositivas: `docs/presentacion.pdf` (fuente editable: `docs/presentacion/presentacion.html`).

## Reparto y tiempos

| Min. | Diapositivas | Quién | Contenido |
| --- | --- | --- | --- |
| 0:00 – 1:30 | 1-2 | Joaquín Álvarez Julia | Presentación del grupo, qué es Recetea y tipos de usuario |
| 1:30 – 2:30 | 3 | Mikel Echarri Richard | Stack tecnológico y relación con los temas del curso |
| 2:30 – 4:30 | 4-6 | Víctor Hernández Enciso | Arquitectura, MVC, cadena de middlewares y diseño de la API |
| 4:30 – 5:30 | 7 | Mikel Echarri Richard | Modelo de datos en MongoDB y por qué una BD documental |
| 5:30 – 7:00 | 8-9 | Víctor Hernández Enciso | Seguridad: bcrypt, JWT, RBAC, propiedad y ataques |
| 7:00 – 8:00 | 10-11 | Mikel Echarri Richard | Docker Compose, CI y trabajo en equipo con Gitflow |
| 8:00 – 13:30 | 12 | Joaquín Álvarez Julia (maneja) + Víctor Hernández Enciso (comenta) | **Demo en vivo** |
| 13:30 – 15:00 | 13-14 | Todos | Conclusiones, mejoras y preguntas |

## Preparación antes de clase

1. `docker compose down -v` y después `docker compose up -d --build`, para empezar con los datos de demo limpios.
2. Comprobar que `docker compose ps` muestra `recetea-app` como **healthy**.
3. Abrir en el navegador tres pestañas: `http://localhost:3000`, `http://localhost:3000/api-docs` y una ventana de incógnito.
4. Tener a mano las credenciales:
   - Admin: `admin@recetea.dev` / `Admin1234!`
   - Usuaria: `lucia@recetea.dev` / `Lucia1234!`
5. Plan B si falla Docker: `npm install`, `.env` con la URL de MongoDB Atlas y `npm run dev`.

## Guion de la demo (≈ 5 min)

1. **Explorar sin sesión** (30 s)
   - Escribir «huevo» en el buscador: aparecen recetas por título, etiqueta o ingrediente.
   - Pulsar la categoría *Postres* y ordenar por *Mejor valoradas*.
   - Abrir una receta: ingredientes con casillas, pasos y valoraciones.

2. **Registro con validación** (45 s), en la ventana de incógnito
   - Enviar el formulario con un email incorrecto y una contraseña corta: aparecen errores junto a cada campo.
   - Registrarse bien. Mencionar que la contraseña se guarda con bcrypt y que el servidor devuelve un JWT.
   - *(Opcional)* F12 → Application → Local Storage: enseñar el token.

3. **Publicar una receta** (1 min)
   - *+ Nueva receta*: rellenar los campos y añadir ingredientes y pasos con los botones (listas dinámicas con JavaScript).
   - Publicar: redirige al detalle de la nueva receta.

4. **Valorar y favoritos** (45 s)
   - Abrir una receta de otra persona, darle 5 estrellas con un comentario: la media se recalcula al instante.
   - *Guardar en favoritas* → *Mi perfil* → pestaña *Favoritas*.
   - En nuestra propia receta no aparece el formulario de valoración (regla de negocio).

5. **Seguridad en la API con Swagger** (1 min)
   - En `/api-docs`, `POST /auth/login` con Lucía → copiar el token → *Authorize*.
   - `PUT /recipes/{id}` sobre la receta creada en el paso 3 (es de otra persona): **403**.
   - `GET /admin/stats` con el token de Lucía: **403** (RBAC).
   - *(Opcional)* `POST /auth/login` con `{"email": {"$ne": null}, "password": {"$ne": null}}`: **400** (inyección NoSQL bloqueada).

6. **Panel de administración** (45 s)
   - Cerrar sesión y entrar como admin → *Administración*: totales, recetas por categoría y mejor valoradas.
   - Buscar el usuario creado en el paso 2 y cambiarle el rol (efecto inmediato aunque ya tenga token).
   - Eliminarlo: ventana de confirmación y borrado en cascada de sus recetas y valoraciones.

7. **Responsive** (15 s)
   - F12 → modo dispositivo (iPhone): menú hamburguesa y tarjetas en una columna.

## Posibles preguntas

- **¿Por qué JWT en `localStorage` y no una cookie?** Es el esquema de tokens visto en el Tema 6: al enviarse en la cabecera `Authorization`, la API no es vulnerable a CSRF. El riesgo es el XSS, que mitigamos escapando todo el texto de usuario y con la CSP de helmet. Con una cookie `HttpOnly` habría que añadir protección CSRF.
- **¿Cómo invalidáis un token si borráis al usuario?** El middleware `authenticate` busca al usuario en la BD en cada petición: si no existe o ha cambiado de rol, se aplica al momento.
- **¿Por qué MongoDB y no SQL?** Una receta es un documento con listas (ingredientes, pasos, etiquetas) que se leen siempre juntas. Las relaciones se resuelven con referencias y `populate`, y la integridad se mantiene en la capa de servicios.
- **¿Por qué guardar `ratingAvg` en la receta?** Para poder ordenar el listado por valoración sin recorrer todas las reseñas. Se recalcula al crear o borrar una reseña y el cliente no puede modificarlo.
- **¿Qué pasa si se cae MongoDB?** `/api/v1/health` devuelve 503, el HEALTHCHECK marca el contenedor como *unhealthy* y `restart: unless-stopped` lo reinicia.
