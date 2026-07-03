import {
  Prisma,
  PrismaClient,
  UserRole,
  Blog
} from "@prisma/client";

import prisma from "../../config/prisma";

import slugify from "slugify";

import readingTime from "reading-time";

import ApiError from "../../utils/ApiError";

import { CreateBlogDTO } from "./blog.types";

const prismaClient: PrismaClient = prisma;

async function generateUniqueSlug(
  title: string,
  ignoreBlogId?: string
): Promise<string> {

  const baseSlug = slugify(title, {
    lower: true,
    strict: true,
    trim: true
  });

  let slug = baseSlug;

  let counter = 1;

  while (true) {

    const existing = await prismaClient.blog.findFirst({

      where: {

        slug,

        ...(ignoreBlogId && {

          NOT: {

            id: ignoreBlogId

          }

        })

      }

    });

    if (!existing) {

      return slug;

    }

    counter++;

    slug = `${baseSlug}-${counter}`;

  }

}

function calculateReadingTime(

  content: string

): number {

  return Math.max(

    1,

    Math.ceil(

      readingTime(content).minutes

    )

  );

}

async function verifyOwnership(

  blogId: string,

  userId: string,

  role: UserRole

): Promise<Blog> {

  const blog = await prismaClient.blog.findUnique({

    where: {

      id: blogId

    }

  });

  if (!blog) {

    throw new ApiError(

      404,

      "Blog not found."

    );

  }

  if (

    blog.authorId !== userId &&

    role !== UserRole.ADMIN

  ) {

    throw new ApiError(

      403,

      "You are not authorized to perform this action."

    );

  }

  return blog;

}

async function createOrConnectTags(

  tags: string[]

) {

  const createdTags = await Promise.all(

    tags.map(async tag => {

      return prismaClient.tag.upsert({

        where: {

          name: tag

        },

        update: {},

        create: {

          name: tag,

          slug: slugify(tag, {

            lower: true,

            strict: true

          })

        }

      });

    })

  );

  return createdTags;

}

export async function createBlog(

  userId: string,

  data: CreateBlogDTO

) {

  const category = await prismaClient.category.findUnique({

    where: {

      id: data.categoryId

    }

  });

  if (!category) {

    throw new ApiError(

      404,

      "Category not found."

    );

  }

  const slug = await generateUniqueSlug(

    data.title

  );

  const estimatedReadingTime =

    calculateReadingTime(

      data.content

    );

  const tags = await createOrConnectTags(

    data.tags

  );

  const blog = await prismaClient.blog.create({

    data: {

      title: data.title,

      slug,

      excerpt: data.excerpt,

      content: data.content,

      coverImage: data.coverImage,

      readingTime: estimatedReadingTime,

      authorId: userId,

      categoryId: data.categoryId,

      tags: {

        connect: tags.map(tag => ({

          id: tag.id

        }))

      }

    },

    include: {

      author: true,

      category: true,

      tags: true

    }

  });

  return blog;

}

export async function getAllBlogs(

  page: number,

  limit: number,

  search?: string

) {

  const skip =

    (page - 1) * limit;

  const where: Prisma.BlogWhereInput = {

    published: true

  };

  if (search) {

    where.OR = [

      {

        title: {

          contains: search,

          mode: "insensitive"

        }

      },

      {

        content: {

          contains: search,

          mode: "insensitive"

        }

      }

    ];

  }

  const [blogs, total] =

    await prismaClient.$transaction([

      prismaClient.blog.findMany({

        where,

        skip,

        take: limit,

        orderBy: {

          createdAt: "desc"

        },

        include: {

          author: {

            select: {

              id: true,

              name: true,

              username: true

            }

          },

          category: true,

          tags: true

        }

      }),

      prismaClient.blog.count({

        where

      })

    ]);

  return {

    page,

    limit,

    total,

    blogs

  };

}

export async function getBlogBySlug(
  slug: string
) {
  const blog = await prismaClient.blog.findUnique({
    where: {
      slug,
    },

    include: {
      author: {
        select: {
          id: true,
          name: true,
          username: true,
          avatar: true,
        },
      },

      category: true,

      tags: true,

      comments: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!blog) {
    throw new ApiError(404, "Blog not found.");
  }

  await prismaClient.blog.update({
    where: {
      id: blog.id,
    },

    data: {
      views: {
        increment: 1,
      },
    },
  });

  return blog;
}

export async function updateBlog(
  blogId: string,
  userId: string,
  role: UserRole,
  data: Partial<CreateBlogDTO>
) {
  await verifyOwnership(
    blogId,
    userId,
    role
  );

  const updateData: Prisma.BlogUpdateInput = {};

  if (data.title !== undefined) {
    updateData.title = data.title;

    updateData.slug = await generateUniqueSlug(
      data.title,
      blogId
    );
  }

  if (data.excerpt !== undefined) {
    updateData.excerpt = data.excerpt;
  }

  if (data.content !== undefined) {
    updateData.content = data.content;

    updateData.readingTime =
      calculateReadingTime(
        data.content
      );
  }

  if (data.coverImage !== undefined) {
    updateData.coverImage =
      data.coverImage;
  }

  if (data.categoryId !== undefined) {
    updateData.category = {
      connect: {
        id: data.categoryId,
      },
    };
  }

  if (data.tags !== undefined) {
    const tags =
      await createOrConnectTags(
        data.tags
      );

    updateData.tags = {
      set: [],

      connect: tags.map((tag) => ({
        id: tag.id,
      })),
    };
  }

  const updated =
    await prismaClient.blog.update({
      where: {
        id: blogId,
      },

      data: updateData,

      include: {
        author: true,
        category: true,
        tags: true,
      },
    });

  return updated;
}

export async function deleteBlog(
  blogId: string,
  userId: string,
  role: UserRole
) {
  await verifyOwnership(
    blogId,
    userId,
    role
  );

  await prismaClient.blog.delete({
    where: {
      id: blogId,
    },
  });

  return {
    message: "Blog deleted successfully.",
  };
}

export async function publishBlog(
  blogId: string,
  userId: string,
  role: UserRole
) {
  await verifyOwnership(
    blogId,
    userId,
    role
  );

  return prismaClient.blog.update({
    where: {
      id: blogId,
    },

    data: {
      published: true,

      publishedAt: new Date(),
    },
  });
}

export async function unpublishBlog(
  blogId: string,
  userId: string,
  role: UserRole
) {
  await verifyOwnership(
    blogId,
    userId,
    role
  );

  return prismaClient.blog.update({
    where: {
      id: blogId,
    },

    data: {
      published: false,

      publishedAt: null,
    },
  });
}

export async function getBlogsByCategory(
  slug: string
) {
  return prismaClient.blog.findMany({
    where: {
      published: true,

      category: {
        slug,
      },
    },

    include: {
      author: true,

      category: true,

      tags: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getBlogsByTag(
  slug: string
) {
  return prismaClient.blog.findMany({
    where: {
      published: true,

      tags: {
        some: {
          slug,
        },
      },
    },

    include: {
      author: true,

      category: true,

      tags: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getMyBlogs(
  userId: string
) {
  return prismaClient.blog.findMany({
    where: {
      authorId: userId,
    },

    include: {
      category: true,

      tags: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}