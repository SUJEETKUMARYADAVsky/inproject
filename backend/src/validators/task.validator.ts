import { body, param } from "express-validator";

export const createTaskValidator = [
  body("title")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Title must be between 2 and 120 characters")
    .escape(),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description can be up to 500 characters")
    .escape()
];

export const updateTaskValidator = [
  param("id").isMongoId().withMessage("Invalid task id"),
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Title must be between 2 and 120 characters")
    .escape(),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description can be up to 500 characters")
    .escape(),
  body("completed")
    .optional()
    .isBoolean()
    .withMessage("completed must be a boolean")
];

export const taskIdValidator = [
  param("id").isMongoId().withMessage("Invalid task id")
];
