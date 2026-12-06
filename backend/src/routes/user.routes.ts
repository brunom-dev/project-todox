import { Router } from "express";
import { UserController } from "../controllers/user.controller.js";
import { AuthController } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    loginSchema,
    registerSchema,
    updateProfileSchema,
} from "../schemas/auth.schema.js";

const userRoutes = Router();
const userController = new UserController();
const authController = new AuthController();

userRoutes.post("/users", validate(registerSchema), userController.create);
userRoutes.post("/login", validate(loginSchema), authController.login);
userRoutes.post("/auth/login", validate(loginSchema), authController.login);

userRoutes.get("/users/me", authMiddleware, userController.me);
userRoutes.put(
    "/users/profile",
    authMiddleware,
    validate(updateProfileSchema),
    userController.updateProfile,
);

export { userRoutes };
