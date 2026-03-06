import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeBannerRegisterUseCase } from "@/use-cases/factories/banners/make-banner-register-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function bannersRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const bannersRegisterSchema = z.object({
    mediaId: z.uuid(),
    link: z.url().optional(),
  });

  try {
    const data = bannersRegisterSchema.parse(req.body);

    const registerUseCase = makeBannerRegisterUseCase();

    const banner = await registerUseCase.execute(data);

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "banner",
      resourceId: banner.id,
    });

    return res.status(201).send({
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
