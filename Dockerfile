# ---------------------------------------------------------
# Imagen de la aplicación Recetea (Node.js + Express)
# ---------------------------------------------------------

# Imagen base con la versión de Node fijada. Se usa la variante "slim" (Debian, glibc):
# más ligera que la completa y compatible con el módulo nativo de bcrypt.
FROM node:24-slim

LABEL org.opencontainers.image.title="Recetea" \
      org.opencontainers.image.description="Plataforma web para compartir recetas (Node.js + Express + MongoDB)" \
      org.opencontainers.image.version="1.0.0"

ENV NODE_ENV=production
WORKDIR /app

# 1) Primero solo package.json y package-lock.json: si no cambian las dependencias,
#    Docker reutiliza esta capa de la caché y la instalación no se repite.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# 2) Después el código de la aplicación (.dockerignore excluye node_modules, .env, docs...)
COPY src ./src
COPY public ./public
COPY scripts ./scripts

# 3) Ejecutar como usuario sin privilegios (la imagen oficial de Node incluye el usuario "node")
USER node

EXPOSE 3000

# Comprueba cada 30 s que la API responde y que la base de datos está conectada
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/v1/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/server.js"]
