import { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";
import { AppError } from "./error.middleware";

export const validateRequest = (req: Request, _res: Response, next: NextFunction): void => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    next(new AppError(400, "Validation failed", result.array()));
    return;
  }

  next();
};
