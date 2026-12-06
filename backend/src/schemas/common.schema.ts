import { z } from "zod";

export const uuidParamSchema = z.object({
    id: z.uuid({ error: "ID inválido." }),
});

export const isoDateTimeSchema = z.iso.datetime({
    offset: true,
    error: "Data deve estar no formato ISO 8601 (ex: 2026-12-31T23:59:59Z).",
});
