# Guía de trabajo en equipo

## Flujo de ramas (Gitflow)

| Rama | Uso |
| --- | --- |
| `main` | Versión estable y entregable. Siempre funciona. Solo recibe merges desde `develop` (o `hotfix/*`). |
| `develop` | Rama de integración: aquí se juntan las funcionalidades terminadas. |
| `feature/<nombre>` | Una rama por funcionalidad, creada desde `develop`. Ej.: `feature/valoraciones`. |
| `fix/<nombre>` | Corrección de un error detectado en `develop`. |
| `hotfix/<nombre>` | Corrección urgente sobre `main`. |

```bash
git checkout develop
git pull
git checkout -b feature/favoritos
# ...trabajo y commits...
git push -u origin feature/favoritos
# Abrir una Pull Request hacia develop en GitHub
```

## Commits

- Commits **pequeños y cohesivos**: un cambio lógico por commit.
- Mensajes **claros y en imperativo**, con un prefijo que indique el tipo de cambio:
  - `feat:` nueva funcionalidad → `feat: añadir filtro por tiempo máximo`
  - `fix:` corrección → `fix: recalcular la media al borrar una reseña`
  - `docs:` documentación → `docs: documentar endpoints de administración`
  - `style:` estilos/formato → `style: menú hamburguesa en móvil`
  - `refactor:` mejora interna sin cambiar el comportamiento
  - `chore:` configuración, dependencias, Docker…

## Pull Requests

1. Toda la integración en `develop` y en `main` se hace mediante **Pull Request**.
2. Otro miembro del equipo **revisa** el código y prueba la funcionalidad antes de aprobarla.
3. La comprobación automática de **GitHub Actions** debe pasar.
4. Antes de fusionar, actualizar la rama con `develop` (`git pull origin develop`) y resolver conflictos.
5. Después de fusionar, borrar la rama.

## Normas de código

- JavaScript con módulos ES (`import`/`export`) en el backend, comillas dobles y punto y coma.
- Estructura MVC: las rutas solo enlazan middlewares y controladores; la lógica va en los controladores y los servicios.
- Validar siempre la entrada con `express-validator` y responder con los códigos HTTP adecuados.
- Nunca subir el fichero `.env` ni credenciales al repositorio.
- Documentar en `src/docs/openapi.yaml` cualquier endpoint nuevo o modificado.

## Reparto del trabajo

| Miembro | Responsabilidades |
| --- | --- |
| Víctor Hernández Enciso | Autenticación (registro, login, JWT), autorización (RBAC y propiedad), seguridad (helmet, validaciones), panel de administración (API) |
| Joaquín Álvarez Julia | Frontend: maquetación HTML, estilos responsive, JavaScript de cada página, consumo de la API con Fetch |
| Mikel Echarri Richard | Modelos de Mongoose, recetas, valoraciones y favoritos (API), datos de demo, Docker/Docker Compose, documentación (README, OpenAPI, informe) |

Las tareas se gestionan como *issues* en GitHub, asignadas a cada miembro y enlazadas a su Pull Request.
