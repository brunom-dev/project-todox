import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import {
    assertCategoryOwnership,
    assertGoalOwnership,
    OwnershipError,
} from "../lib/ownership.js";

export class TaskController {
    async create(req: Request, res: Response) {
        try {
            const { title, description, status, dueDate, categoryId, goalId } =
                req.body;
            const userId = req.userId;

            if (typeof categoryId === "string") {
                await assertCategoryOwnership(userId, categoryId);
            }
            if (typeof goalId === "string") {
                await assertGoalOwnership(userId, goalId);
            }

            const data: Prisma.TaskUncheckedCreateInput = {
                title,
                userId,
            };

            if (description !== undefined) data.description = description;
            if (status !== undefined) data.status = status;
            if (dueDate !== undefined) {
                data.dueDate = dueDate ? new Date(dueDate) : null;
            }
            if (categoryId !== undefined) data.categoryId = categoryId;
            if (goalId !== undefined) data.goalId = goalId;

            const task = await prisma.task.create({
                data,
                include: {
                    category: true,
                    goal: true,
                },
            });

            return res.status(201).json(task);
        } catch (error) {
            if (error instanceof OwnershipError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            const prismaErr = error as { code?: string };
            if (prismaErr.code === "P2003") {
                return res.status(400).json({
                    error: "Categoria ou Meta fornecida não existe.",
                });
            }
            console.error(
                "Erro ao criar tarefa:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }

    async list(req: Request, res: Response) {
        try {
            const userId = req.userId;
            const { status, categoryId, goalId, date } = req.query;

            const where: Prisma.TaskWhereInput = { userId };

            if (status) {
                where.status = String(status);
            }
            if (categoryId) {
                where.categoryId = String(categoryId);
            }
            if (goalId) {
                where.goalId = String(goalId);
            }
            if (date) {
                const searchDate = new Date(String(date));
                if (!isNaN(searchDate.getTime())) {
                    const nextDay = new Date(searchDate);
                    nextDay.setDate(searchDate.getDate() + 1);

                    where.dueDate = {
                        gte: searchDate,
                        lt: nextDay,
                    };
                }
            }

            const tasks = await prisma.task.findMany({
                where,
                include: {
                    category: true,
                    goal: true,
                },
                orderBy: [
                    { dueDate: { sort: "asc", nulls: "last" } },
                    { createdAt: "desc" },
                ],
            });

            return res.json(tasks);
        } catch (error) {
            console.error(
                "Erro ao listar tarefas:",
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

            const { title, description, status, dueDate, categoryId, goalId } =
                req.body;
            const userId = req.userId;

            const task = await prisma.task.findUnique({
                where: { id },
            });

            if (!task || task.userId !== userId) {
                return res
                    .status(404)
                    .json({ error: "Tarefa não encontrada." });
            }

            if (typeof categoryId === "string") {
                await assertCategoryOwnership(userId, categoryId);
            }
            if (typeof goalId === "string") {
                await assertGoalOwnership(userId, goalId);
            }

            const data: Prisma.TaskUncheckedUpdateInput = {};

            if (title !== undefined) data.title = title;
            if (description !== undefined) data.description = description;
            if (status !== undefined) data.status = status;
            if (dueDate !== undefined) {
                data.dueDate = dueDate ? new Date(dueDate) : null;
            }
            if (categoryId !== undefined) data.categoryId = categoryId;
            if (goalId !== undefined) data.goalId = goalId;

            const updatedTask = await prisma.task.update({
                where: { id },
                data,
                include: {
                    category: true,
                    goal: true,
                },
            });

            return res.json(updatedTask);
        } catch (error) {
            if (error instanceof OwnershipError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            const prismaErr = error as { code?: string };
            if (prismaErr.code === "P2003") {
                return res.status(400).json({
                    error: "Categoria ou Meta fornecida não existe.",
                });
            }
            console.error(
                "Erro ao atualizar tarefa:",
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

            const task = await prisma.task.findUnique({
                where: { id },
            });

            if (!task || task.userId !== userId) {
                return res
                    .status(404)
                    .json({ error: "Tarefa não encontrada." });
            }

            await prisma.task.delete({
                where: { id },
            });

            return res.status(204).send();
        } catch (error) {
            console.error(
                "Erro ao excluir tarefa:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }

    async alerts(req: Request, res: Response) {
        try {
            const userId = req.userId;
            const now = new Date();

            // Prazos em até 3 dias
            const limitDate = new Date();
            limitDate.setDate(now.getDate() + 3);

            const overdue = await prisma.task.findMany({
                where: {
                    userId,
                    status: { not: "DONE" },
                    dueDate: { lt: now },
                },
                include: { category: true, goal: true },
                orderBy: { dueDate: "asc" },
            });

            const upcoming = await prisma.task.findMany({
                where: {
                    userId,
                    status: { not: "DONE" },
                    dueDate: {
                        gte: now,
                        lte: limitDate,
                    },
                },
                include: { category: true, goal: true },
                orderBy: { dueDate: "asc" },
            });

            return res.json({
                overdue,
                upcoming,
            });
        } catch (error) {
            console.error(
                "Erro ao buscar alertas de tarefas:",
                error instanceof Error ? error.message : "Erro desconhecido",
            );
            return res.status(500).json({ error: "Erro interno." });
        }
    }
}
