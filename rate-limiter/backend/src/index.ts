import "dotenv/config";
import express from "express";
import { checkRateLimit } from "./rate-limiter.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/ping", checkRateLimit,  async (req, res) => 
{
  res.json({ success: true, message: "pong" });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
