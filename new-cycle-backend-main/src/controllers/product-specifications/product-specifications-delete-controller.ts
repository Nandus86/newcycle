import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductSpecificationDeleteUseCase } from "@/use-cases/factories/product-specifications/make-product-specifications-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function productSpecificationsDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productSpecificationDeleteParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = productSpecificationDeleteParamsSchema.parse(req.params);

    const deleteUseCase = makeProductSpecificationDeleteUseCase();

    await deleteUseCase.execute(id);

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "product-specification",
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
