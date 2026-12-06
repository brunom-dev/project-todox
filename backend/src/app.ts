import express, {
    type NextFunction,
    type Request,
    type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { prisma } from "./lib/prisma.js";
import { getAllowedOrigins } from "./lib/env.js";
import { userRoutes } from "./routes/user.routes.js";
import { categoryRoutes } from "./routes/category.routes.js";
import { goalRoutes } from "./routes/goal.routes.js";
import { taskRoutes } from "./routes/task.routes.js";
import { dashboardRoutes } from "./routes/dashboard.routes.js";
import { swaggerDocument } from "./docs/swagger.js";

export interface CreateAppOptions {
    enableRateLimit?: boolean;
}

const LOCAL_DEV_ORIGIN_REGEX =
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp(options: CreateAppOptions = {}): express.Express {
    const app = express();

    app.disable("x-powered-by");

    app.use(
        helmet({
            contentSecurityPolicy: false,
        }),
    );

    const allowedOrigins = getAllowedOrigins();
    app.use(
        cors({
            origin: (origin, callback) => {
                if (!origin) {
                    callback(null, true);
                    return;
                }

                if (allowedOrigins !== null) {
                    callback(null, allowedOrigins.includes(origin));
                    return;
                }

                if (process.env.NODE_ENV === "production") {
                    callback(null, false);
                    return;
                }

                callback(null, LOCAL_DEV_ORIGIN_REGEX.test(origin));
            },
        }),
    );

    app.use(express.json({ limit: "100kb" }));

    const shouldEnableRateLimit =
        options.enableRateLimit ?? process.env.NODE_ENV !== "test";

    if (shouldEnableRateLimit) {
        const authLimiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 20,
            standardHeaders: true,
            legacyHeaders: false,
            message: {
                error: "Muitas tentativas. Tente novamente em alguns minutos.",
            },
        });

        app.post(["/api/login", "/api/auth/login", "/api/users"], authLimiter);
    }

    app.get("/ping", async (_req, res) => {
        try {
            await prisma.$queryRaw`SELECT 1`;
            res.json({
                message:
                    "API rodando e Banco conectado com sucesso via Prisma Adapter!",
            });
        } catch {
            res.status(500).json({ error: "Erro ao conectar no banco" });
        }
    });

    // Documentação Swagger (OpenAPI 3.0)
    app.get(["/api/docs.json", "/docs.json"], (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.send(swaggerDocument);
    });

    const swaggerUiMiddleware = swaggerUi.setup(swaggerDocument, {
        customSiteTitle: "TodoX API Docs",
    });
    app.use(["/api/docs", "/docs"], swaggerUi.serve, swaggerUiMiddleware);

    app.use("/api", userRoutes);
    app.use("/api", categoryRoutes);
    app.use("/api", goalRoutes);
    app.use("/api", taskRoutes);
    app.use("/api", dashboardRoutes);

    // Tratamento global de erros (inclui JSON malformado e falhas inesperadas sem vazar stack)
    app.use(
        (
            err: unknown,
            _req: Request,
            res: Response,
            _next: NextFunction,
        ) => {
            const parseErr = err as { status?: number; type?: string };
            if (
                err instanceof SyntaxError &&
                (parseErr.status === 400 ||
                    parseErr.type === "entity.parse.failed")
            ) {
                return res
                    .status(400)
                    .json({ error: "JSON inválido no corpo da requisição." });
            }

            console.error(
                "Erro não tratado:",
                err instanceof Error ? err.message : "Erro desconhecido",
            );
            return res
                .status(500)
                .json({ error: "Erro interno no servidor." });
        },
    );

    return app;
}

export const app = createApp();
