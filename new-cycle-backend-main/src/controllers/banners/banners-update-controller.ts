import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeBannerUpdateUseCase } from "@/use-cases/factories/banners/make-banner-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function bannersUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const bannersUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const bannersUpdateBodySchema = z.object({
    link: z.url().nullable().optional(),
  });

  try {
    const { id } = bannersUpdateParamsSchema.parse(req.params);
    const data = bannersUpdateBodySchema.parse(req.body);

    const updateUseCase = makeBannerUpdateUseCase();

    const banner = await updateUseCase.execute({
      id,
      ...data,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "banner",
      resourceId: banner.id,
    });

    return res.status(200).send({
      banner,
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
