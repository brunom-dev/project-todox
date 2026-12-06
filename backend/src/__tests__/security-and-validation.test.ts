import {
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import request from "supertest";

interface StoredUser {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    createdAt: Date;
}

interface StoredCategory {
    id: string;
    name: string;
    color: string | null;
    userId: string;
    parentId: string | null;
}

interface StoredGoal {
    id: string;
    title: string;
    description: string | null;
    deadline: Date | null;
    userId: string;
    createdAt: Date;
}

interface StoredTask {
    id: string;
    title: string;
    description: string | null;
    status: string;
    dueDate: Date | null;
    userId: string;
    categoryId: string | null;
    goalId: string | null;
    createdAt: Date;
}

const store = vi.hoisted(() => ({
    users: [] as StoredUser[],
    categories: [] as StoredCategory[],
    goals: [] as StoredGoal[],
    tasks: [] as StoredTask[],
    createPayloads: [] as Array<Record<string, unknown>>,
}));

vi.mock("../lib/prisma.js", () => {
    const pickFields = <T extends Record<string, unknown>>(
        row: T,
        select?: Record<string, boolean>,
    ): Record<string, unknown> => {
        if (!select) return { ...row };
        const result: Record<string, unknown> = {};
        for (const [key, enabled] of Object.entries(select)) {
            if (enabled) {
                result[key] = row[key];
            }
        }
        return result;
    };

    const hydrateTask = (
        task: StoredTask,
        include?: { category?: boolean; goal?: boolean },
    ) => {
        const base: Record<string, unknown> = { ...task };
        if (include?.category) {
            base.category =
                store.categories.find((c) => c.id === task.categoryId) ?? null;
        }
        if (include?.goal) {
            base.goal = store.goals.find((g) => g.id === task.goalId) ?? null;
        }
        return base;
    };

    return {
        prisma: {
            $queryRaw: vi.fn(async () => [{ "?column?": 1 }]),
            user: {
                findUnique: vi.fn(
                    async ({
                        where,
                        select,
                    }: {
                        where: { id?: string; email?: string };
                        select?: Record<string, boolean>;
                    }) => {
                        const found = store.users.find((u) =>
                            where.id
                                ? u.id === where.id
                                : u.email === where.email,
                        );
                        return found ? pickFields(found as unknown as Record<string, unknown>, select) : null;
                    },
                ),
                create: vi.fn(
                    async ({
                        data,
                    }: {
                        data: Record<string, unknown>;
                    }) => {
                        store.createPayloads.push({ ...data });
                        const user: StoredUser = {
                            id: crypto.randomUUID(),
                            name: String(data.name),
                            email: String(data.email),
                            password_hash: String(data.password_hash),
                            createdAt: new Date(),
                        };
                        store.users.push(user);
                        return { ...user };
                    },
                ),
                update: vi.fn(
                    async ({
                        where,
                        data,
                        select,
                    }: {
                        where: { id: string };
                        data: Record<string, unknown>;
                        select?: Record<string, boolean>;
                    }) => {
                        const idx = store.users.findIndex(
                            (u) => u.id === where.id,
                        );
                        if (idx === -1) return null;
                        const current = store.users[idx]!;
                        const updated: StoredUser = {
                            ...current,
                            ...(data.name !== undefined
                                ? { name: String(data.name) }
                                : {}),
                            ...(data.password_hash !== undefined
                                ? { password_hash: String(data.password_hash) }
                                : {}),
                        };
                        store.users[idx] = updated;
                        return pickFields(
                            updated as unknown as Record<string, unknown>,
                            select,
                        );
                    },
                ),
            },
            category: {
                findUnique: vi.fn(
                    async ({ where }: { where: { id: string } }) =>
                        store.categories.find((c) => c.id === where.id) ?? null,
                ),
                findFirst: vi.fn(
                    async ({
                        where,
                        select,
                    }: {
                        where: { id?: string; userId?: string };
                        select?: Record<string, boolean>;
                    }) => {
                        const found = store.categories.find(
                            (c) =>
                                (where.id === undefined || c.id === where.id) &&
                                (where.userId === undefined ||
                                    c.userId === where.userId),
                        );
                        return found
                            ? pickFields(
                                  found as unknown as Record<string, unknown>,
                                  select,
                              )
                            : null;
                    },
                ),
                findMany: vi.fn(
                    async ({ where }: { where: { userId: string } }) =>
                        store.categories
                            .filter((c) => c.userId === where.userId)
                            .map((c) => ({
                                ...c,
                                children: store.categories.filter(
                                    (child) => child.parentId === c.id,
                                ),
                            })),
                ),
                create: vi.fn(
                    async ({ data }: { data: Record<string, unknown> }) => {
                        store.createPayloads.push({ ...data });
                        const category: StoredCategory = {
                            id: crypto.randomUUID(),
                            name: String(data.name),
                            color:
                                data.color !== undefined
                                    ? (data.color as string | null)
                                    : null,
                            userId: String(data.userId),
                            parentId:
                                data.parentId !== undefined
                                    ? (data.parentId as string | null)
                                    : null,
                        };
                        store.categories.push(category);
                        return { ...category };
                    },
                ),
                update: vi.fn(
                    async ({
                        where,
                        data,
                    }: {
                        where: { id: string };
                        data: Record<string, unknown>;
                    }) => {
                        const idx = store.categories.findIndex(
                            (c) => c.id === where.id,
                        );
                        if (idx === -1) return null;
                        const current = store.categories[idx]!;
                        const updated: StoredCategory = {
                            ...current,
                            ...(data.name !== undefined
                                ? { name: String(data.name) }
                                : {}),
                            ...(data.color !== undefined
                                ? { color: data.color as string | null }
                                : {}),
                            ...(data.parentId !== undefined
                                ? { parentId: data.parentId as string | null }
                                : {}),
                        };
                        store.categories[idx] = updated;
                        return { ...updated };
                    },
                ),
                delete: vi.fn(async ({ where }: { where: { id: string } }) => {
                    store.categories = store.categories.filter(
                        (c) => c.id !== where.id,
                    );
                    return {};
                }),
            },
            goal: {
                findUnique: vi.fn(
                    async ({ where }: { where: { id: string } }) =>
                        store.goals.find((g) => g.id === where.id) ?? null,
                ),
                findFirst: vi.fn(
                    async ({
                        where,
                        select,
                    }: {
                        where: { id?: string; userId?: string };
                        select?: Record<string, boolean>;
                    }) => {
                        const found = store.goals.find(
                            (g) =>
                                (where.id === undefined || g.id === where.id) &&
                                (where.userId === undefined ||
                                    g.userId === where.userId),
                        );
                        return found
                            ? pickFields(
                                  found as unknown as Record<string, unknown>,
                                  select,
                              )
                            : null;
                    },
                ),
                findMany: vi.fn(
                    async ({ where }: { where: { userId: string } }) =>
                        store.goals
                            .filter((g) => g.userId === where.userId)
                            .map((g) => ({
                                ...g,
                                tasks: store.tasks.filter(
                                    (t) => t.goalId === g.id,
                                ),
                            })),
                ),
                create: vi.fn(
                    async ({ data }: { data: Record<string, unknown> }) => {
                        store.createPayloads.push({ ...data });
                        const goal: StoredGoal = {
                            id: crypto.randomUUID(),
                            title: String(data.title),
                            description:
                                data.description !== undefined
                                    ? (data.description as string | null)
                                    : null,
                            deadline:
                                data.deadline instanceof Date
                                    ? data.deadline
                                    : data.deadline
                                      ? new Date(String(data.deadline))
                                      : null,
                            userId: String(data.userId),
                            createdAt: new Date(),
                        };
                        store.goals.push(goal);
                        return { ...goal };
                    },
                ),
                update: vi.fn(
                    async ({
                        where,
                        data,
                    }: {
                        where: { id: string };
                        data: Record<string, unknown>;
                    }) => {
                        const idx = store.goals.findIndex(
                            (g) => g.id === where.id,
                        );
                        if (idx === -1) return null;
                        const current = store.goals[idx]!;
                        const updated: StoredGoal = {
                            ...current,
                            ...(data.title !== undefined
                                ? { title: String(data.title) }
                                : {}),
                            ...(data.description !== undefined
                                ? {
                                      description: data.description as
                                          | string
                                          | null,
                                  }
                                : {}),
                            ...(data.deadline !== undefined
                                ? {
                                      deadline:
                                          data.deadline === null
                                              ? null
                                              : data.deadline instanceof Date
                                                ? data.deadline
                                                : new Date(
                                                      String(data.deadline),
                                                  ),
                                  }
                                : {}),
                        };
                        store.goals[idx] = updated;
                        return { ...updated };
                    },
                ),
                delete: vi.fn(async ({ where }: { where: { id: string } }) => {
                    store.goals = store.goals.filter((g) => g.id !== where.id);
                    return {};
                }),
            },
            task: {
                findUnique: vi.fn(
                    async ({ where }: { where: { id: string } }) =>
                        store.tasks.find((t) => t.id === where.id) ?? null,
                ),
                findMany: vi.fn(
                    async ({
                        where,
                        include,
                    }: {
                        where: {
                            userId: string;
                            status?: string;
                            categoryId?: string;
                            goalId?: string;
                        };
                        include?: { category?: boolean; goal?: boolean };
                    }) =>
                        store.tasks
                            .filter((t) => {
                                if (t.userId !== where.userId) return false;
                                if (where.status && t.status !== where.status)
                                    return false;
                                if (
                                    where.categoryId &&
                                    t.categoryId !== where.categoryId
                                )
                                    return false;
                                if (where.goalId && t.goalId !== where.goalId)
                                    return false;
                                return true;
                            })
                            .map((t) => hydrateTask(t, include)),
                ),
                create: vi.fn(
                    async ({
                        data,
                        include,
                    }: {
                        data: Record<string, unknown>;
                        include?: { category?: boolean; goal?: boolean };
                    }) => {
                        store.createPayloads.push({ ...data });
                        const task: StoredTask = {
                            id: crypto.randomUUID(),
                            title: String(data.title),
                            description:
                                data.description !== undefined
                                    ? (data.description as string | null)
                                    : null,
                            status:
                                data.status !== undefined
                                    ? String(data.status)
                                    : "TODO",
                            dueDate:
                                data.dueDate instanceof Date
                                    ? data.dueDate
                                    : data.dueDate
                                      ? new Date(String(data.dueDate))
                                      : null,
                            userId: String(data.userId),
                            categoryId:
                                data.categoryId !== undefined
                                    ? (data.categoryId as string | null)
                                    : null,
                            goalId:
                                data.goalId !== undefined
                                    ? (data.goalId as string | null)
                                    : null,
                            createdAt: new Date(),
                        };
                        store.tasks.push(task);
                        return hydrateTask(task, include);
                    },
                ),
                update: vi.fn(
                    async ({
                        where,
                        data,
                        include,
                    }: {
                        where: { id: string };
                        data: Record<string, unknown>;
                        include?: { category?: boolean; goal?: boolean };
                    }) => {
                        const idx = store.tasks.findIndex(
                            (t) => t.id === where.id,
                        );
                        if (idx === -1) return null;
                        const current = store.tasks[idx]!;
                        const updated: StoredTask = {
                            ...current,
                            ...(data.title !== undefined
                                ? { title: String(data.title) }
                                : {}),
                            ...(data.description !== undefined
                                ? {
                                      description: data.description as
                                          | string
                                          | null,
                                  }
                                : {}),
                            ...(data.status !== undefined
                                ? { status: String(data.status) }
                                : {}),
                            ...(data.dueDate !== undefined
                                ? {
                                      dueDate:
                                          data.dueDate === null
                                              ? null
                                              : data.dueDate instanceof Date
                                                ? data.dueDate
                                                : new Date(
                                                      String(data.dueDate),
                                                  ),
                                  }
                                : {}),
                            ...(data.categoryId !== undefined
                                ? {
                                      categoryId: data.categoryId as
                                          | string
                                          | null,
                                  }
                                : {}),
                            ...(data.goalId !== undefined
                                ? { goalId: data.goalId as string | null }
                                : {}),
                        };
                        store.tasks[idx] = updated;
                        return hydrateTask(updated, include);
                    },
                ),
                delete: vi.fn(async ({ where }: { where: { id: string } }) => {
                    store.tasks = store.tasks.filter((t) => t.id !== where.id);
                    return {};
                }),
            },
        },
    };
});

import { createApp } from "../app.js";

const TEST_SECRET = "test-jwt-secret-todox-12345";
const app = createApp({ enableRateLimit: false });

const USER_A_ID = "11111111-1111-4111-8111-111111111111";
const USER_B_ID = "22222222-2222-4222-8222-222222222222";

function makeToken(userId: string) {
    return jwt.sign({ id: userId }, TEST_SECRET, { expiresIn: "1h" });
}

describe("TodoX Backend — Regressões Críticas, Segurança RN01 e Validação Zod v4", () => {
    beforeAll(() => {
        process.env.JWT_SECRET = TEST_SECRET;
    });

    beforeEach(() => {
        process.env.JWT_SECRET = TEST_SECRET;
        store.users = [
            {
                id: USER_A_ID,
                name: "Usuário A",
                email: "usera@todox.dev",
                password_hash: "hash-a",
                createdAt: new Date(),
            },
            {
                id: USER_B_ID,
                name: "Usuário B",
                email: "userb@todox.dev",
                password_hash: "hash-b",
                createdAt: new Date(),
            },
        ];
        store.categories = [];
        store.goals = [];
        store.tasks = [];
        store.createPayloads = [];
    });

    describe("Regressão de Updates Parciais (PUT preservando campos omitidos)", () => {
        it("preserva dueDate, description, categoryId e goalId ao alternar apenas status da tarefa", async () => {
            const tokenA = makeToken(USER_A_ID);

            const catRes = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Faculdade", color: "#3B82F6" });
            expect(catRes.status).toBe(201);

            const goalRes = await request(app)
                .post("/api/goals")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({
                    title: "Passar no Semestre",
                    deadline: "2026-12-20T23:59:59.000Z",
                });
            expect(goalRes.status).toBe(201);

            const dueDateIso = "2026-12-15T23:59:59.000Z";
            const taskRes = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({
                    title: "Entregar trabalho final",
                    description: "Revisar bibliografia",
                    dueDate: dueDateIso,
                    categoryId: catRes.body.id,
                    goalId: goalRes.body.id,
                });
            expect(taskRes.status).toBe(201);

            // Toggle rápido enviando somente { status: "DONE" }
            const toggleRes = await request(app)
                .put(`/api/tasks/${taskRes.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ status: "DONE" });

            expect(toggleRes.status).toBe(200);
            expect(toggleRes.body.status).toBe("DONE");
            expect(toggleRes.body.dueDate).toBe(dueDateIso);
            expect(toggleRes.body.description).toBe("Revisar bibliografia");
            expect(toggleRes.body.categoryId).toBe(catRes.body.id);
            expect(toggleRes.body.goalId).toBe(goalRes.body.id);

            // Limpeza explícita com null continua funcionando
            const clearRes = await request(app)
                .put(`/api/tasks/${taskRes.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ dueDate: null });

            expect(clearRes.status).toBe(200);
            expect(clearRes.body.dueDate).toBeNull();
        });

        it("preserva deadline e description ao atualizar apenas title da meta", async () => {
            const tokenA = makeToken(USER_A_ID);
            const deadlineIso = "2026-12-30T23:59:59.000Z";

            const goalRes = await request(app)
                .post("/api/goals")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({
                    title: "Meta Original",
                    description: "Descrição detalhada",
                    deadline: deadlineIso,
                });
            expect(goalRes.status).toBe(201);

            const updateRes = await request(app)
                .put(`/api/goals/${goalRes.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ title: "Meta Atualizada" });

            expect(updateRes.status).toBe(200);
            expect(updateRes.body.title).toBe("Meta Atualizada");
            expect(updateRes.body.description).toBe("Descrição detalhada");
            expect(updateRes.body.deadline).toBe(deadlineIso);

            const clearDeadlineRes = await request(app)
                .put(`/api/goals/${goalRes.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ deadline: null });

            expect(clearDeadlineRes.status).toBe(200);
            expect(clearDeadlineRes.body.deadline).toBeNull();
        });
    });

    describe("Isolamento de Dados RN01 (Proteção contra IDOR)", () => {
        it("bloqueia criação e edição de tarefa vinculada a categoria ou meta de outro usuário", async () => {
            const tokenA = makeToken(USER_A_ID);
            const tokenB = makeToken(USER_B_ID);

            const catA = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Categoria Privada A" });

            const goalA = await request(app)
                .post("/api/goals")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ title: "Meta Privada A" });

            const createWithCatA = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenB}`)
                .send({
                    title: "Tentativa IDOR categoria",
                    categoryId: catA.body.id,
                });
            expect(createWithCatA.status).toBe(400);

            const createWithGoalA = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenB}`)
                .send({
                    title: "Tentativa IDOR meta",
                    goalId: goalA.body.id,
                });
            expect(createWithGoalA.status).toBe(400);

            const taskB = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenB}`)
                .send({ title: "Tarefa legítima B" });
            expect(taskB.status).toBe(201);

            const updateWithCatA = await request(app)
                .put(`/api/tasks/${taskB.body.id}`)
                .set("Authorization", `Bearer ${tokenB}`)
                .send({ categoryId: catA.body.id });
            expect(updateWithCatA.status).toBe(400);

            const updateWithGoalA = await request(app)
                .put(`/api/tasks/${taskB.body.id}`)
                .set("Authorization", `Bearer ${tokenB}`)
                .send({ goalId: goalA.body.id });
            expect(updateWithGoalA.status).toBe(400);
        });

        it("bloqueia parentId de outro usuário, auto-referência e ciclos em categorias", async () => {
            const tokenA = makeToken(USER_A_ID);
            const tokenB = makeToken(USER_B_ID);

            const catA = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Pai A" });

            // Usuário B tentando usar parentId de A
            const createChildByB = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenB}`)
                .send({ name: "Filha B", parentId: catA.body.id });
            expect(createChildByB.status).toBe(400);

            // Auto-referência
            const selfRef = await request(app)
                .put(`/api/categories/${catA.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ parentId: catA.body.id });
            expect(selfRef.status).toBe(400);

            // Ciclo A -> B -> A
            const catChildA = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Filha A", parentId: catA.body.id });
            expect(catChildA.status).toBe(201);

            const cycleAttempt = await request(app)
                .put(`/api/categories/${catA.body.id}`)
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ parentId: catChildA.body.id });
            expect(cycleAttempt.status).toBe(400);
        });

        it("retorna 404 ao tentar alterar ou excluir recursos de outro usuário", async () => {
            const tokenA = makeToken(USER_A_ID);
            const tokenB = makeToken(USER_B_ID);

            const taskA = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ title: "Tarefa A" });

            const goalA = await request(app)
                .post("/api/goals")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ title: "Meta A" });

            const catA = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Categoria A" });

            expect(
                (
                    await request(app)
                        .put(`/api/tasks/${taskA.body.id}`)
                        .set("Authorization", `Bearer ${tokenB}`)
                        .send({ title: "Hijack" })
                ).status,
            ).toBe(404);

            expect(
                (
                    await request(app)
                        .delete(`/api/tasks/${taskA.body.id}`)
                        .set("Authorization", `Bearer ${tokenB}`)
                ).status,
            ).toBe(404);

            expect(
                (
                    await request(app)
                        .put(`/api/goals/${goalA.body.id}`)
                        .set("Authorization", `Bearer ${tokenB}`)
                        .send({ title: "Hijack" })
                ).status,
            ).toBe(404);

            expect(
                (
                    await request(app)
                        .delete(`/api/categories/${catA.body.id}`)
                        .set("Authorization", `Bearer ${tokenB}`)
                ).status,
            ).toBe(404);
        });
    });

    describe("Validação Zod v4 e Prevenção de Mass Assignment", () => {
        it("retorna 400 com details formatado a partir de error.issues do Zod v4", async () => {
            const tokenA = makeToken(USER_A_ID);

            const res = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({
                    title: "",
                    dueDate: "data-invalida",
                    categoryId: "nao-e-uuid",
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Erro de validação nos dados enviados.");
            expect(Array.isArray(res.body.details)).toBe(true);
            expect(res.body.details.length).toBeGreaterThanOrEqual(3);
            expect(res.body.details[0]).toHaveProperty("path");
            expect(res.body.details[0]).toHaveProperty("message");
        });

        it("valida UUID de params, query de listagem, cor HEX e pares de senha no perfil", async () => {
            const tokenA = makeToken(USER_A_ID);

            const invalidParam = await request(app)
                .put("/api/tasks/not-a-uuid")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ status: "DONE" });
            expect(invalidParam.status).toBe(400);

            const invalidQuery = await request(app)
                .get("/api/tasks?status=INVALIDO&date=2026-99")
                .set("Authorization", `Bearer ${tokenA}`);
            expect(invalidQuery.status).toBe(400);

            const invalidColor = await request(app)
                .post("/api/categories")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ name: "Saúde", color: "vermelho" });
            expect(invalidColor.status).toBe(400);

            const orphanPassword = await request(app)
                .put("/api/users/profile")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({ newPassword: "novaSenha123" });
            expect(orphanPassword.status).toBe(400);

            const invalidRegister = await request(app)
                .post("/api/users")
                .send({ name: "B", email: "email-invalido", password: "123" });
            expect(invalidRegister.status).toBe(400);
        });

        it("remove campos extras desconhecidos do req.body (proteção contra Mass Assignment)", async () => {
            const tokenA = makeToken(USER_A_ID);

            const res = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${tokenA}`)
                .send({
                    title: "Tarefa Limpa",
                    userId: USER_B_ID,
                    isAdmin: true,
                });

            expect(res.status).toBe(201);
            expect(res.body.userId).toBe(USER_A_ID);
            const recordedPayload =
                store.createPayloads[store.createPayloads.length - 1];
            expect(recordedPayload).not.toHaveProperty("isAdmin");
            expect(recordedPayload?.userId).toBe(USER_A_ID);
        });
    });

    describe("Autenticação, Hardening HTTP e Tratamento de Erros", () => {
        it("rejeita ausência de token, esquema não-Bearer e token inválido com 401", async () => {
            const noAuth = await request(app).get("/api/tasks");
            expect(noAuth.status).toBe(401);

            const basicAuth = await request(app)
                .get("/api/tasks")
                .set("Authorization", "Basic dXNlcjpwYXNz");
            expect(basicAuth.status).toBe(401);

            const badToken = await request(app)
                .get("/api/tasks")
                .set("Authorization", "Bearer token.invalido.aqui");
            expect(badToken.status).toBe(401);
        });

        it("retorna 500 de configuração se JWT_SECRET estiver ausente sem mascarar como 401", async () => {
            const tokenA = makeToken(USER_A_ID);
            delete process.env.JWT_SECRET;

            const res = await request(app)
                .get("/api/tasks")
                .set("Authorization", `Bearer ${tokenA}`);

            expect(res.status).toBe(500);
            expect(res.body.error).toBe(
                "Erro de configuração de autenticação.",
            );
        });

        it("aplica headers Helmet, oculta x-powered-by e trata JSON malformado", async () => {
            const pingRes = await request(app).get("/ping");
            expect(pingRes.status).toBe(200);
            expect(pingRes.headers["x-content-type-options"]).toBe("nosniff");
            expect(pingRes.headers["x-powered-by"]).toBeUndefined();

            const malformedJson = await request(app)
                .post("/api/login")
                .set("Content-Type", "application/json")
                .send('{"email": "broken"');
            expect(malformedJson.status).toBe(400);
            expect(malformedJson.body.error).toBe(
                "JSON inválido no corpo da requisição.",
            );
        });

        it("ativa headers de rate limiting nas rotas de autenticação quando habilitado", async () => {
            const rateLimitedApp = createApp({ enableRateLimit: true });

            const res = await request(rateLimitedApp)
                .post("/api/login")
                .send({ email: "naoexiste@todox.dev", password: "123" });

            expect(res.status).toBe(401);
            expect(res.headers["ratelimit-limit"]).toBeDefined();
            expect(res.headers["ratelimit-remaining"]).toBeDefined();
        });
    });
});
