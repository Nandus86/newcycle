import { makeGalleryListUseCase } from "@/use-cases/factories/gallery/make-gallery-list-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function galleryListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const galleryListQuerySchema = z.object({
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const { orderByCreatedAt, take, skip } = galleryListQuerySchema.parse(
      req.query,
    );

    const listUseCase = makeGalleryListUseCase();

    const { galleryItems, total } = await listUseCase.execute(
      undefined,
      { createdAt: orderByCreatedAt || "desc" },
      take,
      skip,
    );

    const pageSize = take || 10;
    const page = Math.floor((skip || 0) / pageSize) + 1;
    const totalPages = Math.ceil(total / pageSize);

    return res.status(200).send({
      galleryItems,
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
