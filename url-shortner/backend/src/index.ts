import "dotenv/config";
import express from "express";

import {nanoid} from 'nanoid';
import { addNewUrl, findUrl } from "./services/url_shortner.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post('/shorten', async (req, res) => {
  const oldUrl = req.body.url;
  if(!oldUrl) {
    res.status(400).json({error: "Please provide a valid URL"});
  }
  const nanoidCode = nanoid(8);
  const urlCode = await addNewUrl(oldUrl, nanoidCode);

  res.status(201).json({shortUrl: `${req.headers.host}/${urlCode}`})

})

app.get('/:code', async (req, res) => {
  const code = req.params.code;

  const originalUrl = await findUrl(code);

  res.redirect(originalUrl as string);
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
