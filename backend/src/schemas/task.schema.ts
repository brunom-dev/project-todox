import { z } from "zod";
import { isoDateTimeSchema } from "./common.schema.js";

export const taskStatusValues = ["TODO", "IN_PROGRESS", "DONE"] as const;

export const createTaskSchema = z.object({
    title: z
        .string({ error: "Título é obrigatório." })
        .trim()
        .min(1, "Título não pode estar vazio.")
        .max(200, "Título deve ter no máximo 200 caracteres."),
    description: z
        .string()
        .max(2000, "Descrição deve ter no máximo 2000 caracteres.")
        .optional()
        .nullable(),
    status: z.enum(taskStatusValues).optional(),
    dueDate: isoDateTimeSchema.optional().nullable(),
    categoryId: z
        .uuid({ error: "O ID da categoria deve ser um UUID válido." })
        .optional()
        .nullable(),
    goalId: z
        .uuid({ error: "O ID da meta deve ser um UUID válido." })
        .optional()
        .nullable(),
});

export const updateTaskSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Título não pode estar vazio.")
        .max(200, "Título deve ter no máximo 200 caracteres.")
        .optional(),
    description: z
        .string()
        .max(2000, "Descrição deve ter no máximo 2000 caracteres.")
        .optional()
        .nullable(),
    status: z.enum(taskStatusValues).optional(),
    dueDate: isoDateTimeSchema.optional().nullable(),
    categoryId: z
        .uuid({ error: "O ID da categoria deve ser um UUID válido." })
        .optional()
        .nullable(),
    goalId: z
        .uuid({ error: "O ID da meta deve ser um UUID válido." })
        .optional()
        .nullable(),
});

export const listTasksQuerySchema = z.object({
    status: z.enum(taskStatusValues).optional(),
    categoryId: z
        .uuid({ error: "O ID da categoria deve ser um UUID válido." })
        .optional(),
    goalId: z
        .uuid({ error: "O ID da meta deve ser um UUID válido." })
        .optional(),
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD.")
        .optional(),
});
