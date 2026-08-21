import "dotenv/config";
import express from "express";
import cors from "cors";
import { loginUser, saveUser } from "./services/jwt_auth.js";
import jwt from 'jsonwebtoken';
const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
}));
app.use(express.json());

const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  console.log(authHeader)
  const token = authHeader;
  console.log(token)
  if(!token) {
    return res.json({message: "Token not found return to login page"})
  }

  jwt.verify(token, process.env.JWT_SECRET as string, (err: any, decodedUser: any) => {
    if(err) {
      console.log(err)
      return res.json({message: "Invalid token, redirect to login page"})
    }
    req.user = decodedUser;
    next();
    
  })
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  const user = await saveUser({ email, password });
  res.status(201).json(user);
})

app.post('/login', async (req, res) => {
  const {email, password} = req.body;

  const user = await loginUser(email, password);
  res.status(201).json(user);

});

app.get('/profile', authenticateToken, (req, res) => {
  res.json({message: `Welcome back user: ${req.user?.email}`})
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});


