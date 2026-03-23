import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../../client/dist");

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    mongo: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use("/api/dashboard", dashboardRoutes);

app.use(express.static(clientDistPath));

app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api")) {
    return next();
  }

  return response.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(PORT, async () => {
  console.log(`Server listening on http://localhost:${PORT}`);

  if (!MONGODB_URI) {
    console.log("MONGODB_URI not set. Using in-memory fallback until Mongo is configured.");
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed. API will continue with in-memory fallback.");
  }
});
