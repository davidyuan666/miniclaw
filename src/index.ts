import { loadConfig, getConfig } from "./core/config.js";
import { initDatabase, closeDatabase } from "./core/db.js";
import { logger } from "./core/logger.js";
import { startGateway, stopGateway } from "./gateway/server.js";

process.env.HTTPS_PROXY = "socks5://127.0.0.1:9788";
process.env.HTTP_PROXY = "socks5://127.0.0.1:9788";
process.env.ALL_PROXY = "socks5://127.0.0.1:9788";

async function main(): Promise<void> {
  console.log(`
  ██████╗ ██╗██████╗ ███████╗██╗     ██╗███╗   ██╗███████╗
  ██╔══██╗██║██╔══██╗██╔════╝██║     ██║████╗  ██║██╔════╝
  ██║  ██║██║██████╔╝█████╗  ██║     ██║██╔██╗ ██║█████╗  
  ██║  ██║██║██╔═══╝ ██╔══╝  ██║     ██║██║╚██╗██║██╔══╝  
  ██████╔╝██║██║     ███████╗███████╗██║██║ ╚████║███████╗
  ╚═════╝ ╚═╝╚═╝     ╚══════╝╚══════╝╚═╝╚═╝  ╚═══╝╚══════╝
  
  MiniClaw - Simple AI Assistant Gateway (HTTP API Mode)
  `);

  try {
    loadConfig();
    const config = getConfig();
    logger.info("Configuration loaded");

    initDatabase();
    logger.info("Database initialized");

    await startGateway();

    logger.info("MiniClaw is running! Press Ctrl+C to stop.");

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    logger.error("Failed to start MiniClaw", error);
    process.exit(1);
  }
}

async function shutdown(): Promise<void> {
  logger.info("Shutting down...");

  try {
    await stopGateway();
    closeDatabase();
    logger.info("MiniClaw stopped gracefully");
    process.exit(0);
  } catch (error) {
    logger.error("Error during shutdown", error);
    process.exit(1);
  }
}

main();
