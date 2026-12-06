import { z } from "zod";

const emailField = z
    .string({ error: "E-mail é obrigatório." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Informe um e-mail válido." }));

export const registerSchema = z.object({
    name: z
        .string({ error: "Nome é obrigatório." })
        .trim()
        .min(2, "Nome deve ter pelo menos 2 caracteres.")
        .max(120, "Nome deve ter no máximo 120 caracteres."),
    email: emailField,
    password: z
        .string({ error: "Senha é obrigatória." })
        .min(6, "A senha deve ter no mínimo 6 caracteres.")
        .max(128, "A senha deve ter no máximo 128 caracteres."),
});

export const loginSchema = z.object({
    email: emailField,
    password: z
        .string({ error: "Senha é obrigatória." })
        .min(1, "Senha é obrigatória.")
        .max(128, "Senha inválida."),
});

export const updateProfileSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Nome deve ter pelo menos 2 caracteres.")
            .max(120, "Nome deve ter no máximo 120 caracteres.")
            .optional(),
        oldPassword: z
            .string()
            .min(1, "Senha atual não pode estar vazia.")
            .max(128)
            .optional(),
        newPassword: z
            .string()
            .min(6, "A nova senha deve ter no mínimo 6 caracteres.")
            .max(128, "A nova senha deve ter no máximo 128 caracteres.")
            .optional(),
    })
    .refine(
        (data) =>
            (data.oldPassword === undefined && data.newPassword === undefined) ||
            (data.oldPassword !== undefined && data.newPassword !== undefined),
        {
            message:
                "Para alterar a senha, informe a senha atual e a nova senha.",
            path: ["newPassword"],
        },
    )
    .refine(
        (data) => data.name !== undefined || data.newPassword !== undefined,
        {
            message: "Informe ao menos um campo para atualização.",
        },
    );
