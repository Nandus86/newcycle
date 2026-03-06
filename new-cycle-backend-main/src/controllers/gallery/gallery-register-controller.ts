import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeGalleryRegisterUseCase } from "@/use-cases/factories/gallery/make-gallery-register-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function galleryRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const galleryRegisterSchema = z.object({
    name: z.string().min(1),
    mediaId: z.string().uuid(),
    link: z.string().url().optional(),
  });

  try {
    const data = galleryRegisterSchema.parse(req.body);

    const registerUseCase = makeGalleryRegisterUseCase();

    const galleryItem = await registerUseCase.execute(data);

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "gallery",
      resourceId: galleryItem.id,
    });

    return res.status(201).send({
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
