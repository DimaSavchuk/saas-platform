import express from "express";
import cors from "cors";
import { ENV } from "./config/env.js";
import { connectDB, disconnectDB, isDBConnected } from "./config/connectDB.js";

const app = express();

app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  const dbUp = isDBConnected();
  const code = dbUp ? 200 : 503;

  res.status(code).json({
    code,
    message: dbUp ? "success" : "database unavailable",
    data: { db: dbUp ? "up" : "down" },
  });
});

const start = async () => {
  try {
    await connectDB();

    const server = app.listen(ENV.PORT, () => {
      console.log(`Server running on http://localhost:${ENV.PORT}`);
    });

    const shutdown = async (signal: string) => {
      console.log(`${signal} received, shutting down...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", (error as Error).message);
    process.exit(1);
  }
};

start();
