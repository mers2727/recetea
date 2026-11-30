import "dotenv/config";

// Configuración de la aplicación a partir de variables de entorno (.env)
const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL || "mongodb://127.0.0.1:27017/recetea",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h",
  saltRounds: Number(process.env.SALT_ROUNDS) || 12,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  seedDemoData: process.env.SEED_DEMO_DATA === "true",
  adminEmail: process.env.ADMIN_EMAIL || "admin@recetea.dev",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin1234!",
};

// Sin secreto para firmar los tokens la aplicación no puede funcionar de forma segura
if (!config.jwtSecret) {
  console.error("Falta la variable de entorno JWT_SECRET (revisa el fichero .env)");
  process.exit(1);
}

export default config;
