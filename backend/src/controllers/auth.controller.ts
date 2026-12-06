import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { getJwtSecret } from "../lib/env.js";

export class AuthController {
    async login(req: Request, res: Response) {
        try {
            const { email, password } = req.body || {};

            const normalizedEmail =
                typeof email === "string" ? email.trim().toLowerCase() : "";

            if (!normalizedEmail || typeof password !== "string" || !password) {
                return res
                    .status(400)
                    .json({ error: "E-mail e senha são obrigatórios." });
            }

            const user = await prisma.user.findUnique({
                where: { email: normalizedEmail },
            });

            if (!user) {
                return res
                    .status(401)
                    .json({ error: "E-mail ou senha incorretos." });
            }

            const isPasswordValid = await bcrypt.compare(
                password,
                user.password_hash,
            );

            if (!isPasswordValid) {
                return res
                    .status(401)
                    .json({ error: "E-mail ou senha incorretos." });
            }

            const secret = getJwtSecret();

            const token = jwt.sign({ id: user.id }, secret, { expiresIn: "7d" });

            return res.json({
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
                token,
            });
        } catch (error) {
            console.error(
                "Erro ao autenticar usuário:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res
                .status(500)
                .json({ error: "Erro interno no servidor." });
        }
    }
}
