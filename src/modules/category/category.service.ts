import prisma from "../../config/prisma";
import slugify from "slugify";
import ApiError from "../../utils/ApiError";

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });
}

export async function createCategory(name: string) {
  const slug = slugify(name, {
    lower: true,
    strict: true,
  });

  const existing = await prisma.category.findUnique({
    where: {
      slug,
    },
  });

  if (existing) {
    throw new ApiError(400, "Category already exists.");
  }

  return prisma.category.create({
    data: {
      name,
      slug,
    },
  });
}