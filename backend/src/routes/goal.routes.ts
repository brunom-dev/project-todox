import { Router } from "express";
import { GoalController } from "../controllers/goal.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { uuidParamSchema } from "../schemas/common.schema.js";
import { createGoalSchema, updateGoalSchema } from "../schemas/goal.schema.js";

const goalRoutes = Router();
const goalController = new GoalController();

goalRoutes.use("/goals", authMiddleware);

goalRoutes.post("/goals", validate(createGoalSchema), goalController.create);
goalRoutes.get("/goals", goalController.list);
goalRoutes.put(
    "/goals/:id",
    validate(uuidParamSchema, "params"),
    validate(updateGoalSchema),
    goalController.update,
);
goalRoutes.delete(
    "/goals/:id",
    validate(uuidParamSchema, "params"),
    goalController.delete,
);

export { goalRoutes };
