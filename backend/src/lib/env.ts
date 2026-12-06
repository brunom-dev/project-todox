/**
 * Lê e valida a chave secreta JWT configurada no ambiente.
 * Lança erro explícito caso esteja ausente ou vazia.
 */
export function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET?.trim();
    if (!secret) {
        throw new Error("JWT_SECRET não está configurado.");
    }
    return secret;
}

/**
 * Lê a lista de origens permitidas para CORS a partir de ALLOWED_ORIGINS (separadas por vírgula).
 * Retorna null quando não configurada, indicando uso da política padrão por ambiente.
 */
export function getAllowedOrigins(): string[] | null {
    const raw = process.env.ALLOWED_ORIGINS?.trim();
    if (!raw) {
        return null;
    }

    const origins = raw
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    return origins.length > 0 ? origins : null;
}
