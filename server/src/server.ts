
import "dotenv/config";
import app from "./app.js";
import { prisma } from "./config/prisma.js";

const port = Number(process.env.PORT ?? 8009);

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`API listening on port ${port}`);
});

async function shutdown() {
  console.log("Shutting down...");

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
