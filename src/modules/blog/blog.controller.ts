import { Request, Response, NextFunction } from "express";

import {
  createBlog,
  getAllBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog,
  getBlogsByCategory,
  getBlogsByTag,
  getMyBlogs,
} from "./blog.service";

import {
  createBlogSchema,
  updateBlogSchema,
} from "./blog.validator";

import { uploadImage } from "../../utils/uploadImage";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
  
) {
  try {
    const validatedData =
      createBlogSchema.parse(req.body);

      let coverImage: string | undefined;

if (req.file) {

    coverImage = await uploadImage(

        req.file.buffer

    );

}

validatedData.coverImage = coverImage;


    const blog = await createBlog(
      req.user!.userId,
      validatedData
    );

    return res.status(201).json({
      success: true,
      message: "Blog created successfully.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBlogs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const page =
      Number(req.query.page) || 1;

    const limit =
      Number(req.query.limit) || 10;

    const search =
      req.query.search as string | undefined;

    const blogs =
      await getAllBlogs(
        page,
        limit,
        search
      );

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
}

interface GetBlogParams {
  slug: string;
}

export async function getBlog(
  req: Request<GetBlogParams>,
  res: Response,
  next: NextFunction
) {
  try {
    const blog = await getBlogBySlug(req.params.slug);

    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validatedData = updateBlogSchema.parse(req.body);

    const blogId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const blog = await updateBlog(
      blogId,
      req.user!.userId,
      req.user!.role,
      validatedData
    );

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blogId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    await deleteBlog(
      blogId,
      req.user!.userId,
      req.user!.role
    );

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function publish(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blogId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const blog = await publishBlog(
      blogId,
      req.user!.userId,
      req.user!.role
    );

    return res.status(200).json({
      success: true,
      message: "Blog published successfully.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
}

export async function unpublish(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blogId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const blog = await unpublishBlog(
      blogId,
      req.user!.userId,
      req.user!.role
    );

    return res.status(200).json({
      success: true,
      message: "Blog unpublished successfully.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
}

export async function myBlogs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blogs = await getMyBlogs(
      req.user!.userId
    );

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
}

export async function blogsByCategory(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const slug = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;

    const blogs = await getBlogsByCategory(slug);

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
}

export async function blogsByTag(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const slug = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;

    const blogs = await getBlogsByTag(slug);

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully.",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
}