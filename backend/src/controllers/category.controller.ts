import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { assertCategoryParentValid, OwnershipError } from "../lib/ownership.js";

export class CategoryController {
    async create(req: Request, res: Response) {
        try {
            const { name, color, parentId } = req.body;
            const userId = req.userId;

            if (typeof parentId === "string") {
                await assertCategoryParentValid(userId, parentId);
            }

            const data: Prisma.CategoryUncheckedCreateInput = {
                name,
                userId,
            };

            if (color !== undefined) data.color = color;
            if (parentId !== undefined) data.parentId = parentId;

            const category = await prisma.category.create({
                data,
            });

            return res.status(201).json(category);
        } catch (error) {
            if (error instanceof OwnershipError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(
                "Erro ao criar categoria:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }

    async list(req: Request, res: Response) {
        try {
            const userId = req.userId;

            const categories = await prisma.category.findMany({
                where: { userId },
                include: {
                    children: true,
                },
            });

            return res.json(categories);
        } catch (error) {
            console.error(
                "Erro ao listar categorias:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }

    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;

            if (!id || Array.isArray(id)) {
                return res.status(400).json({ error: "ID inválido." });
            }

            const { name, color, parentId } = req.body;
            const userId = req.userId;

            const category = await prisma.category.findUnique({
                where: { id },
            });

            if (!category || category.userId !== userId) {
                return res
                    .status(404)
                    .json({ error: "Categoria não encontrada." });
            }

            if (typeof parentId === "string") {
                await assertCategoryParentValid(userId, parentId, id);
            }

            const data: Prisma.CategoryUncheckedUpdateInput = {};

            if (name !== undefined) data.name = name;
            if (color !== undefined) data.color = color;
            if (parentId !== undefined) data.parentId = parentId;

            const updatedCategory = await prisma.category.update({
                where: { id },
                data,
            });

            return res.json(updatedCategory);
        } catch (error) {
            if (error instanceof OwnershipError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error(
                "Erro ao atualizar categoria:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }

    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;

            if (!id || Array.isArray(id)) {
                return res.status(400).json({ error: "ID inválido." });
            }

            const userId = req.userId;

            const category = await prisma.category.findUnique({
                where: { id },
            });

            if (!category || category.userId !== userId) {
                return res
                    .status(404)
                    .json({ error: "Categoria não encontrada." });
            }

            await prisma.category.delete({
                where: { id },
            });

            return res.status(204).send();
        } catch (error) {
            console.error(
                "Erro ao excluir categoria:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }
}
