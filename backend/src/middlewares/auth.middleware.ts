import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { getJwtSecret } from "../lib/env.js";

interface TokenPayload extends JwtPayload {
    id: string;
}

export function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: "Token não fornecido." });
    }

    const parts = authHeader.trim().split(/\s+/);
    const scheme = parts[0];
    const token = parts[1];

    if (parts.length !== 2 || scheme?.toLowerCase() !== "bearer" || !token) {
        return res.status(401).json({ error: "Token não fornecido." });
    }

    let secret: string;
    try {
        secret = getJwtSecret();
    } catch (error) {
        console.error(
            error instanceof Error ? error.message : "Erro de configuração JWT.",
        );
        return res
            .status(500)
            .json({ error: "Erro de configuração de autenticação." });
    }

    try {
        const decoded = jwt.verify(token, secret);

        if (
            typeof decoded === "string" ||
            typeof (decoded as Partial<TokenPayload>).id !== "string" ||
            (decoded as Partial<TokenPayload>).id!.length === 0
        ) {
            return res.status(401).json({ error: "Token inválido." });
        }

        req.userId = (decoded as TokenPayload).id;
        return next();
    } catch {
        return res.status(401).json({ error: "Token inválido." });
    }
}
