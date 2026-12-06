import { Router } from "express";
import { TaskController } from "../controllers/task.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { uuidParamSchema } from "../schemas/common.schema.js";
import {
    createTaskSchema,
    listTasksQuerySchema,
    updateTaskSchema,
} from "../schemas/task.schema.js";

const taskRoutes = Router();
const taskController = new TaskController();

taskRoutes.use("/tasks", authMiddleware);

taskRoutes.post("/tasks", validate(createTaskSchema), taskController.create);
taskRoutes.get("/tasks/alerts", taskController.alerts);
taskRoutes.get(
    "/tasks",
    validate(listTasksQuerySchema, "query"),
    taskController.list,
);
taskRoutes.put(
    "/tasks/:id",
    validate(uuidParamSchema, "params"),
    validate(updateTaskSchema),
    taskController.update,
);
taskRoutes.delete(
    "/tasks/:id",
    validate(uuidParamSchema, "params"),
    taskController.delete,
);

export { taskRoutes };
