import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/error.middleware";
import { Task } from "../models/task.model";

const canAccessTask = (taskOwnerId: string, requesterId: string, requesterRole: string): boolean => {
  return requesterRole === "admin" || taskOwnerId === requesterId;
};

export const createTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const { title, description } = req.body as {
      title: string;
      description?: string;
    };

    const task = await Task.create({
      title,
      description: description ?? "",
      owner: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Task created",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

export const getMyTasks = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const tasks = await Task.find({ owner: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Tasks fetched",
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tasks = await Task.find()
      .populate("owner", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "All tasks fetched",
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      next(new AppError(404, "Task not found"));
      return;
    }

    if (!canAccessTask(task.owner.toString(), req.user.id, req.user.role)) {
      next(new AppError(403, "Forbidden"));
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task fetched",
      data: task
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      next(new AppError(404, "Task not found"));
      return;
    }

    if (!canAccessTask(task.owner.toString(), req.user.id, req.user.role)) {
      next(new AppError(403, "Forbidden"));
      return;
    }

    const body = req.body as {
      title?: string;
      description?: string;
      completed?: boolean;
    };

    const updates = {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.completed !== undefined ? { completed: body.completed } : {})
    };

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Task updated",
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      next(new AppError(404, "Task not found"));
      return;
    }

    if (!canAccessTask(task.owner.toString(), req.user.id, req.user.role)) {
      next(new AppError(403, "Forbidden"));
      return;
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Task deleted",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
