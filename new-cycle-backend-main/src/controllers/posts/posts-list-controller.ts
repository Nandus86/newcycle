import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makePostListUseCase } from "@/use-cases/factories/posts/make-post-list-use-case.ts";
import { getStatus } from "@/utils/get-status.ts";

export async function postsListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const searchParamsSchema = z.object({
    title: z.string().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    orderByTitle: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    orderByPublishedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const {
      title,
      status,
      orderByTitle,
      orderByCreatedAt,
      orderByPublishedAt,
      take,
      skip,
    } = searchParamsSchema.parse(req.query);

    const postsListUseCase = makePostListUseCase();

    const { posts, total } = await postsListUseCase.execute(
      {
        title: {
          contains: title,
          mode: "insensitive",
        },
        status: {
          equals: status ? getStatus(status) : undefined,
        },
      },
      {
        title: orderByTitle,
        publishedAt: orderByPublishedAt,
        createdAt: orderByCreatedAt,
      },
      take,
      skip,
    );

    // Calcula metadados de paginação
    const pageSize = take || 10;
    const page = Math.floor((skip || 0) / pageSize) + 1;
    const totalPages = Math.ceil(total / pageSize);

    return res.status(200).send({
      posts,
      pagination: {
        total,
        page,
        pageSize,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    throw error;
  }
}
