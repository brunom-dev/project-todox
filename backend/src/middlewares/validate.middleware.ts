import type { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";

export type ValidationTarget = "body" | "params" | "query";

export const validate = (
    schema: z.ZodType,
    target: ValidationTarget = "body",
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const rawInput =
                target === "body" ? (req.body ?? {}) : req[target];
            const parsed = schema.parse(rawInput);

            if (target === "body") {
                req.body = parsed;
            }

            return next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({
                    error: "Erro de validação nos dados enviados.",
                    details: error.issues.map((issue) => ({
                        path: issue.path.join("."),
                        message: issue.message,
                    })),
                });
            }
            return res
                .status(500)
                .json({ error: "Erro interno na validação." });
        }
    };
};
