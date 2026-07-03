import { Request, Response, NextFunction } from "express";

import {
  getCategories,
  createCategory,
} from "./category.service";

import { createCategorySchema } from "./category.validator";

export async function getAllCategories(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const categories = await getCategories();

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully.",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validatedData =
      createCategorySchema.parse(req.body);

    const category =
      await createCategory(validatedData.name);

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}