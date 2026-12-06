import { z } from "zod";
import { isoDateTimeSchema } from "./common.schema.js";

export const createGoalSchema = z.object({
    title: z
        .string({ error: "Título é obrigatório." })
        .trim()
        .min(1, "Título não pode estar vazio.")
        .max(200, "Título deve ter no máximo 200 caracteres."),
    description: z
        .string()
        .max(5000, "Descrição deve ter no máximo 5000 caracteres.")
        .optional()
        .nullable(),
    deadline: isoDateTimeSchema.optional().nullable(),
});

export const updateGoalSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Título não pode estar vazio.")
        .max(200, "Título deve ter no máximo 200 caracteres.")
        .optional(),
    description: z
        .string()
        .max(5000, "Descrição deve ter no máximo 5000 caracteres.")
        .optional()
        .nullable(),
    deadline: isoDateTimeSchema.optional().nullable(),
});
