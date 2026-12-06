import { z } from "zod";

const hexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const createCategorySchema = z.object({
    name: z
        .string({ error: "Nome é obrigatório." })
        .trim()
        .min(1, "Nome não pode estar vazio.")
        .max(80, "Nome deve ter no máximo 80 caracteres."),
    color: z
        .string()
        .trim()
        .regex(
            hexColorRegex,
            "Cor deve estar no formato hexadecimal (ex: #3B82F6).",
        )
        .optional()
        .nullable(),
    parentId: z
        .uuid({ error: "O ID da categoria pai deve ser um UUID válido." })
        .optional()
        .nullable(),
});

export const updateCategorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Nome não pode estar vazio.")
        .max(80, "Nome deve ter no máximo 80 caracteres.")
        .optional(),
    color: z
        .string()
        .trim()
        .regex(
            hexColorRegex,
            "Cor deve estar no formato hexadecimal (ex: #3B82F6).",
        )
        .optional()
        .nullable(),
    parentId: z
        .uuid({ error: "O ID da categoria pai deve ser um UUID válido." })
        .optional()
        .nullable(),
});
