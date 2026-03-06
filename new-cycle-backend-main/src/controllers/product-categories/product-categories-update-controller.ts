import type { FastifyReply, FastifyRequest } from "fastify";
import slugify from "slugify";
import { z, ZodError } from "zod";
import { makeProductCategoryUpdateUseCase } from "@/use-cases/factories/product-categories/make-product-category-update-use-case.ts";
import { ProductCategoryAlreadyExistsError } from "@/use-cases/errors/product-category-already-exists-error.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function productCategoriesUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productCategoryUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const productCategoryUpdateSchema = z.object({
    name: z.string(),
    slug: z.string(),
  });

  try {
    const { id } = productCategoryUpdateParamsSchema.parse(req.params);

    const { name, slug } = productCategoryUpdateSchema.parse(req.body);

    const parsedSlug = slugify.default(slug, {
      lower: true,
      strict: true,
      trim: true,
    });

    const updateUseCase = makeProductCategoryUpdateUseCase();

    const productCategory = await updateUseCase.execute(id, {
      name,
      slug: parsedSlug,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "product-category",
      resourceId: productCategory.id,
    });

    return res.status(200).send({
      productCategory,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    if (error instanceof ProductCategoryAlreadyExistsError) {
      return res.status(409).send({ message: error.message });
    }

    throw error;
  }
}
