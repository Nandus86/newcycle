import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductUpdateStatusUseCase } from "@/use-cases/factories/products/make-products-update-status-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function productsUpdateStatusController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productsUpdateStatusParamsSchema = z.object({
    id: z.uuid(),
  });

  const productsUpdateStatusBodySchema = z.object({
    status: z.enum(["DRAFT", "PUBLISHED"]),
  });

  try {
    const { id } = productsUpdateStatusParamsSchema.parse(req.params);
    const { status } = productsUpdateStatusBodySchema.parse(req.body);

    const updateStatusUseCase = makeProductUpdateStatusUseCase();

    const product = await updateStatusUseCase.execute(id, status);

    await registerAuditLog(req, {
      action: "STATUS_UPDATE",
      resourceType: "product",
      resourceId: product.id,
    });

    return res.status(200).send({
      product,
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
