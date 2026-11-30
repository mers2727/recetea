import mongoose from "mongoose";

export async function connectDB(databaseUrl) {
  await mongoose.connect(databaseUrl);
  console.log("Conectado a MongoDB");
}

export async function closeDB() {
  await mongoose.connection.close();
  console.log("Conexión con MongoDB cerrada");
}

export function isDBConnected() {
  // readyState 1 = conectado
  return mongoose.connection.readyState === 1;
}
