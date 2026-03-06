import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductUpdateFeaturedUseCase } from "@/use-cases/factories/products/make-products-update-featured-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function productsUpdateFeaturedController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productsUpdateFeaturedParamsSchema = z.object({
    id: z.uuid(),
  });

  const productsUpdateFeaturedBodySchema = z.object({
    isFeatured: z.boolean(),
  });

  try {
    const { id } = productsUpdateFeaturedParamsSchema.parse(req.params);
    const { isFeatured } = productsUpdateFeaturedBodySchema.parse(req.body);

    const updateFeaturedUseCase = makeProductUpdateFeaturedUseCase();

    const product = await updateFeaturedUseCase.execute(id, isFeatured);

    await registerAuditLog(req, {
      action: "FEATURED_UPDATE",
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
