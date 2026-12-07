import "dotenv/config";
import { createServer } from "node:http";
import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { initializeSockets } from "./sockets/index.js";
import logger from "./utils/logger.js";

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to a random value of at least 32 characters");
  }
  await connectDatabase();
  const server = createServer(app);
  initializeSockets(server);
  const port = Number(process.env.PORT) || 5000;
  server.listen(port, () => logger.info("Pulseworks API listening", { port }));
}

start().catch((error) => {
  logger.error("Server startup failed", { error: error.message });
  process.exitCode = 1;
});
