import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

export class UserController {
    async create(req: Request, res: Response) {
        try {
            const { name, email, password } = req.body;
            const normalizedEmail = String(email).trim().toLowerCase();

            const userExists = await prisma.user.findUnique({
                where: { email: normalizedEmail },
            });

            if (userExists) {
                return res
                    .status(409)
                    .json({ error: "Este e-mail já está em uso." });
            }

            const salt = await bcrypt.genSalt(10);
            const password_hash = await bcrypt.hash(password, salt);

            const user = await prisma.user.create({
                data: {
                    name,
                    email: normalizedEmail,
                    password_hash,
                },
            });

            return res.status(201).json({
                id: user.id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
            });
        } catch (error) {
            console.error(
                "Erro ao cadastrar usuário:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res
                .status(500)
                .json({ error: "Erro interno no servidor." });
        }
    }

    async me(req: Request, res: Response) {
        try {
            const userId = req.userId;

            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                },
            });

            if (!user) {
                return res
                    .status(404)
                    .json({ error: "Usuário não encontrado." });
            }

            return res.json(user);
        } catch (error) {
            console.error(
                "Erro ao obter perfil:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res
                .status(500)
                .json({ error: "Erro interno no servidor." });
        }
    }

    async updateProfile(req: Request, res: Response) {
        try {
            const userId = req.userId;
            const { name, oldPassword, newPassword } = req.body;

            const user = await prisma.user.findUnique({
                where: { id: userId },
            });

            if (!user) {
                return res
                    .status(404)
                    .json({ error: "Usuário não encontrado." });
            }

            const dataToUpdate: Prisma.UserUpdateInput = {};

            if (name !== undefined) {
                dataToUpdate.name = name;
            }

            if (oldPassword !== undefined && newPassword !== undefined) {
                const isPasswordValid = await bcrypt.compare(
                    oldPassword,
                    user.password_hash,
                );
                if (!isPasswordValid) {
                    return res
                        .status(401)
                        .json({ error: "Senha atual incorreta." });
                }

                const salt = await bcrypt.genSalt(10);
                dataToUpdate.password_hash = await bcrypt.hash(
                    newPassword,
                    salt,
                );
            }

            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: dataToUpdate,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                },
            });

            return res.json(updatedUser);
        } catch (error) {
            console.error(
                "Erro ao atualizar perfil:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res
                .status(500)
                .json({ error: "Erro interno no servidor." });
        }
    }
}
