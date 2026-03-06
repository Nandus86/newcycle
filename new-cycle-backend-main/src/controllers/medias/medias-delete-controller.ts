import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeMediaDeleteUseCase } from "@/use-cases/factories/medias/make-medias-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function mediasDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = mediaParamsSchema.parse(req.params);

    const mediaDeleteUseCase = makeMediaDeleteUseCase();

    await mediaDeleteUseCase.execute(id);

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "media",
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
