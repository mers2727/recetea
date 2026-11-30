import app from "./app.js";
import config from "./config/config.js";
import { closeDB, connectDB } from "./config/db.js";
import { seedDatabase } from "./seed/seed.js";

try {
  await connectDB(config.databaseUrl);

  // Carga datos de demostración si la base de datos está vacía (SEED_DEMO_DATA=true)
  if (config.seedDemoData) {
    const message = await seedDatabase();
    console.log(message);
  }

  app.listen(config.port, () => {
    console.log(`Servidor escuchando en http://localhost:${config.port}`);
  });
} catch (error) {
  console.error("Error al arrancar el servidor:", error.message);
  process.exit(1);
}

// Cierre ordenado: Ctrl+C (SIGINT) o "docker stop" (SIGTERM)
async function shutdown() {
  await closeDB();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
