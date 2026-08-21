import "dotenv/config";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post('/login', (req, res) => {
  
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
