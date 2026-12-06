import { prisma } from "./prisma.js";

/**
 * Erro de domínio para violações de posse ou hierarquia inválida de relacionamentos (RN01).
 */
export class OwnershipError extends Error {
    public readonly statusCode: number;

    constructor(message: string, statusCode = 400) {
        super(message);
        this.name = "OwnershipError";
        this.statusCode = statusCode;
    }
}

/**
 * Garante que a categoria pertence ao usuário autenticado antes de vinculá-la a uma tarefa.
 */
export async function assertCategoryOwnership(
    userId: string,
    categoryId: string,
): Promise<void> {
    const category = await prisma.category.findFirst({
        where: { id: categoryId, userId },
        select: { id: true },
    });

    if (!category) {
        throw new OwnershipError("Categoria fornecida não existe.", 400);
    }
}

/**
 * Garante que a meta pertence ao usuário autenticado antes de vinculá-la a uma tarefa.
 */
export async function assertGoalOwnership(
    userId: string,
    goalId: string,
): Promise<void> {
    const goal = await prisma.goal.findFirst({
        where: { id: goalId, userId },
        select: { id: true },
    });

    if (!goal) {
        throw new OwnershipError("Meta fornecida não existe.", 400);
    }
}

/**
 * Garante que a categoria pai pertence ao usuário autenticado e não forma ciclos nem auto-referência.
 */
export async function assertCategoryParentValid(
    userId: string,
    parentId: string,
    categoryId?: string,
): Promise<void> {
    if (categoryId && parentId === categoryId) {
        throw new OwnershipError(
            "Uma categoria não pode ser subcategoria de si mesma.",
            400,
        );
    }

    const visited = new Set<string>();
    if (categoryId) {
        visited.add(categoryId);
    }

    let currentId: string | null = parentId;
    let isFirst = true;

    while (currentId) {
        if (visited.has(currentId)) {
            throw new OwnershipError(
                "Hierarquia de categorias inválida: referência circular detectada.",
                400,
            );
        }
        visited.add(currentId);

        const node: { id: string; parentId: string | null } | null =
            await prisma.category.findFirst({
                where: { id: currentId, userId },
                select: { id: true, parentId: true },
            });

        if (!node) {
            if (isFirst) {
                throw new OwnershipError(
                    "Categoria pai fornecida não existe.",
                    400,
                );
            }
            break;
        }

        isFirst = false;
        currentId = node.parentId;
    }
}
