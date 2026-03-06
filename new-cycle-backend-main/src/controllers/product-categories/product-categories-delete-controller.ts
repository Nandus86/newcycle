import { makeProductCategoryDeleteUseCase } from "@/use-cases/factories/product-categories/make-product-category-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export async function productCategoriesDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productCategoryDeleteParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = productCategoryDeleteParamsSchema.parse(req.params);

    const deleteUseCase = makeProductCategoryDeleteUseCase();

    await deleteUseCase.execute(id);

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "product-category",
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
