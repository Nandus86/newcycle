import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePartnerLogoRegisterUseCase } from "@/use-cases/factories/partner-logos/make-partner-logo-register-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function partnerLogosRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const partnerLogosRegisterSchema = z.object({
    name: z.string().min(1),
    mediaId: z.string().uuid(),
    link: z.string().url().optional(),
  });

  try {
    const data = partnerLogosRegisterSchema.parse(req.body);

    const registerUseCase = makePartnerLogoRegisterUseCase();

    const partnerLogo = await registerUseCase.execute(data);

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "partner-logo",
      resourceId: partnerLogo.id,
    });

    return res.status(201).send({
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
