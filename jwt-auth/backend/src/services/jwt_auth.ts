import { prisma } from "../lib/prisma.js"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
export const saveUser = async (user: {email: string, password: string}) => {
    const existingUser = await prisma.user.findUnique({
        where: {
            email: user.email,
        }
    })
    if (existingUser) { 
        return "user already exists";
    }
    const hashedPassword = await bcrypt.hash(user.password, 10);

    const newUser = await prisma.user.create({
        data: {
            email: user.email,
            password: hashedPassword
        }
    })
    const {password: _, ...safeUser} = newUser;
    return safeUser;
}

export const loginUser = async (email: string, password: string) => {
    const user = await prisma.user.findUnique({
        where: {
            email: email,
        }
    })
    if (!user) {
        return "redirect to signup page as user is not found";
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return "Password is incorrect";
    }
    const token = jwt.sign(user, process.env.JWT_SECRET as string, { expiresIn: "1h" });

    return {email: user.email, token: token};

}
