import { NextFunction, Response } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { AuthenticatedRequest, UserRole } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/error.middleware";
import { User } from "../models/user.model";

const signToken = (userId: string, role: UserRole): string => {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    subject: userId
  };

  return jwt.sign({ role }, env.jwtSecret, options);
};

const buildUserPayload = (user: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
});

export const register = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password, role, adminKey } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
      adminKey?: string;
    };

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      next(new AppError(409, "Email already in use"));
      return;
    }

    const requestedRole: UserRole = role === "admin" ? "admin" : "user";
    const finalRole: UserRole =
      requestedRole === "admin" && adminKey === env.adminRegistrationKey ? "admin" : "user";

    if (requestedRole === "admin" && finalRole !== "admin") {
      next(new AppError(403, "Invalid admin registration key"));
      return;
    }

    const createdUser = await User.create({
      name,
      email,
      password,
      role: finalRole
    });

    const token = signToken(createdUser.id, createdUser.role);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        token,
        user: buildUserPayload(createdUser)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      next(new AppError(401, "Invalid email or password"));
      return;
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      next(new AppError(401, "Invalid email or password"));
      return;
    }

    const token = signToken(user.id, user.role);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: buildUserPayload(user)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      next(new AppError(404, "User not found"));
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched",
      data: {
        user: buildUserPayload(user)
      }
    });
  } catch (error) {
    next(error);
  }
};
