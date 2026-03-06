import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeGalleryDeleteUseCase } from "@/use-cases/factories/gallery/make-gallery-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function galleryDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const galleryDeleteParamsSchema = z.object({
    id: z.string().uuid(),
  });

  try {
    const { id } = galleryDeleteParamsSchema.parse(req.params);

    const deleteUseCase = makeGalleryDeleteUseCase();

    await deleteUseCase.execute({ id });

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "gallery",
      resourceId: id,
    });

    return res.status(204).send();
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
