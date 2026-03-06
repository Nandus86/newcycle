import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeBannerDeleteUseCase } from "@/use-cases/factories/banners/make-banner-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function bannersDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const bannersDeleteParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = bannersDeleteParamsSchema.parse(req.params);

    const deleteUseCase = makeBannerDeleteUseCase();

    await deleteUseCase.execute({ id });

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "banner",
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
