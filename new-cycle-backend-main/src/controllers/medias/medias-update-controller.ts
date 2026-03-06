import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeMediaUpdateUseCase } from "@/use-cases/factories/medias/make-medias-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function mediasUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaParamsSchema = z.object({
    id: z.uuid(),
  });

  const mediaBodySchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    altText: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  });

  try {
    const { id } = mediaParamsSchema.parse(req.params);
    const data = mediaBodySchema.parse(req.body);

    const mediaUpdateUseCase = makeMediaUpdateUseCase();

    const media = await mediaUpdateUseCase.execute(id, data);

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "media",
      resourceId: media.id,
    });

    return res.status(200).send({
      media,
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
