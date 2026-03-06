import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductSpecificationUpdateUseCase } from "@/use-cases/factories/product-specifications/make-product-specifications-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function productSpecificationsUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productSpecificationUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const productSpecificationUpdateSchema = z.object({
    key: z.string().min(1).trim().optional(),
    value: z.string().min(1).trim().optional(),
    order: z.coerce.number().int().optional(),
  });

  try {
    const { id } = productSpecificationUpdateParamsSchema.parse(req.params);
    const data = productSpecificationUpdateSchema.parse(req.body);

    const updateUseCase = makeProductSpecificationUpdateUseCase();

    const productSpecification = await updateUseCase.execute(id, data);

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "product-specification",
      resourceId: productSpecification.id,
    });

    return res.status(200).send({ productSpecification });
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
