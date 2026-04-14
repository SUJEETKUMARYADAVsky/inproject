import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "./error.middleware";

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  role: UserRole;
}

export type AuthenticatedRequest = Request & {
  user?: AuthUser;
};

interface JwtTokenPayload {
  sub: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError(401, "Missing or invalid authorization header"));
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtTokenPayload;
    req.user = {
      id: decoded.sub,
      role: decoded.role
    };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};

export const authorize =
  (...roles: UserRole[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "Forbidden: insufficient role"));
      return;
    }

    next();
  };
