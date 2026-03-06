import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeGalleryUpdateUseCase } from "@/use-cases/factories/gallery/make-gallery-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function galleryUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const galleryUpdateParamsSchema = z.object({
    id: z.string().uuid(),
  });

  const galleryUpdateBodySchema = z.object({
    name: z.string().min(1).optional(),
    link: z.string().url().nullable().optional(),
  });

  try {
    const { id } = galleryUpdateParamsSchema.parse(req.params);
    const data = galleryUpdateBodySchema.parse(req.body);

    const updateUseCase = makeGalleryUpdateUseCase();

    const galleryItem = await updateUseCase.execute({
      id,
      ...data,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "gallery",
      resourceId: galleryItem.id,
    });

    return res.status(200).send({
      galleryItem,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    throw error;
  }
}
