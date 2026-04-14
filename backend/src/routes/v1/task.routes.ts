import { Router } from "express";
import {
  createTask,
  deleteTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask
} from "../../controllers/task.controller";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validate.middleware";
import {
  createTaskValidator,
  taskIdValidator,
  updateTaskValidator
} from "../../validators/task.validator";

const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.post("/", createTaskValidator, validateRequest, createTask);
taskRouter.get("/", getMyTasks);
taskRouter.get("/all", authorize("admin"), getAllTasks);
taskRouter.get("/:id", taskIdValidator, validateRequest, getTaskById);
taskRouter.patch("/:id", updateTaskValidator, validateRequest, updateTask);
taskRouter.delete("/:id", taskIdValidator, validateRequest, deleteTask);

export default taskRouter;
