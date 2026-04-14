import { Router } from "express";
import authRouter from "./auth.routes";
import taskRouter from "./task.routes";

const v1Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/tasks", taskRouter);

export default v1Router;
