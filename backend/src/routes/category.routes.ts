import { Router } from "express";
import { CategoryController } from "../controllers/category.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { uuidParamSchema } from "../schemas/common.schema.js";
import {
    createCategorySchema,
    updateCategorySchema,
} from "../schemas/category.schema.js";

const categoryRoutes = Router();
const categoryController = new CategoryController();

categoryRoutes.use("/categories", authMiddleware);

categoryRoutes.post(
    "/categories",
    validate(createCategorySchema),
    categoryController.create,
);
categoryRoutes.get("/categories", categoryController.list);
categoryRoutes.put(
    "/categories/:id",
    validate(uuidParamSchema, "params"),
    validate(updateCategorySchema),
    categoryController.update,
);
categoryRoutes.delete(
    "/categories/:id",
    validate(uuidParamSchema, "params"),
    categoryController.delete,
);

export { categoryRoutes };
