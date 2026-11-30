// Carga datos de demostración en la base de datos de DATABASE_URL
//   npm run seed         → solo si la base de datos está vacía
//   npm run seed:reset   → borra todo y vuelve a cargar
import config from "../src/config/config.js";
import { closeDB, connectDB } from "../src/config/db.js";
import { seedDatabase } from "../src/seed/seed.js";

const reset = process.argv.includes("--reset");

try {
  await connectDB(config.databaseUrl);
  console.log(await seedDatabase(reset));
  console.log(`Administrador: ${config.adminEmail}`);
  console.log("Usuarios demo: lucia@recetea.dev / Lucia1234!, carlos@recetea.dev / Carlos1234!, marta@recetea.dev / Marta1234!");
} catch (error) {
  console.error("Error al cargar los datos:", error.message);
  process.exitCode = 1;
} finally {
  await closeDB();
}
