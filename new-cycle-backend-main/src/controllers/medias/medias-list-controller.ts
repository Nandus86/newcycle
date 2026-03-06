import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makeMediaListUseCase } from "@/use-cases/factories/medias/make-medias-list-use-case.ts";
import { MediaType } from "@prisma/client";

export async function mediasListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaQuerySchema = z.object({
    title: z.string().optional(),
    type: z.nativeEnum(MediaType).optional(),
    orderByTitle: z.enum(["asc", "desc"]).optional(),
    orderByFilename: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const {
      title,
      type,
      orderByTitle,
      orderByFilename,
      orderByCreatedAt,
      take,
      skip,
    } = mediaQuerySchema.parse(req.query);

    const mediaListUseCase = makeMediaListUseCase();

    const { medias, total } = await mediaListUseCase.execute(
      {
        title: title
          ? {
              contains: title,
              mode: "insensitive",
            }
          : undefined,
        type,
      },
      {
        title: orderByTitle,
        filename: orderByFilename,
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
      medias,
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
