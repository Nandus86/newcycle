import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePartnerLogoUpdateUseCase } from "@/use-cases/factories/partner-logos/make-partner-logo-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function partnerLogosUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const partnerLogosUpdateParamsSchema = z.object({
    id: z.string().uuid(),
  });

  const partnerLogosUpdateBodySchema = z.object({
    name: z.string().min(1).optional(),
    link: z.string().url().nullable().optional(),
  });

  try {
    const { id } = partnerLogosUpdateParamsSchema.parse(req.params);
    const data = partnerLogosUpdateBodySchema.parse(req.body);

    const updateUseCase = makePartnerLogoUpdateUseCase();

    const partnerLogo = await updateUseCase.execute({
      id,
      ...data,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "partner-logo",
      resourceId: partnerLogo.id,
    });

    return res.status(200).send({
      partnerLogo,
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
