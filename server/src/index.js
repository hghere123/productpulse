import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

async function start() {
  try {
    await prisma.$connect();
    const server = app.listen(env.port, () => {
      console.log(`ProductPulse API running on http://localhost:${env.port}`);
    });

    server.on("error", (error) => {
      if (error.syscall !== "listen") {
        console.error("Server error", error);
        process.exit(1);
      }

      if (error.code === "EADDRINUSE") {
        console.error(`Port ${env.port} is already in use. Set PORT to a different value.`);
        process.exit(1);
      }

      console.error("Server error", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start ProductPulse API", error);
    process.exit(1);
  }
}

start();

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
