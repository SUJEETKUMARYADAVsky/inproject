import { Router } from "express";
import { getProfile, login, register } from "../../controllers/auth.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validate.middleware";
import { loginValidator, registerValidator } from "../../validators/auth.validator";

const authRouter = Router();

authRouter.post("/register", registerValidator, validateRequest, register);
authRouter.post("/login", loginValidator, validateRequest, login);
authRouter.get("/me", authenticate, getProfile);

export default authRouter;
