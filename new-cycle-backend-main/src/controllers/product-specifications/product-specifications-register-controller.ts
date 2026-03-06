import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makeProductSpecificationRegisterUseCase } from "@/use-cases/factories/product-specifications/make-product-specifications-register-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function productSpecificationsRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productSpecificationsRegisterSchema = z.object({
    key: z.string().min(1).trim(),
    value: z.string().min(1).trim(),
    productId: z.uuid().min(1).trim(),
    order: z.coerce.number().int().optional(),
  });

  try {
    const data = productSpecificationsRegisterSchema.parse(req.body);

    const registerUseCase = makeProductSpecificationRegisterUseCase();

    const productSpecification = await registerUseCase.execute(data);

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "product-specification",
      resourceId: productSpecification.id,
    });

    return res.status(201).send({ productSpecification });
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
