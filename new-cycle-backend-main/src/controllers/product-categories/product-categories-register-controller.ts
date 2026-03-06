import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makeProductCategoryRegisterUseCase } from "@/use-cases/factories/product-categories/make-product-category-register-use-case.ts";
import { ProductCategoryAlreadyExistsError } from "@/use-cases/errors/product-category-already-exists-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import slugify from "slugify";

export async function productCategoriesRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productCategoryRegisterSchema = z.object({
    name: z.string(),
    slug: z.string(),
  });

  try {
    const { name, slug } = productCategoryRegisterSchema.parse(req.body);

    const parsedSlug = slugify.default(slug, {
      lower: true,
      strict: true,
      trim: true,
    });

    const registerUseCase = makeProductCategoryRegisterUseCase();

    const productCategory = await registerUseCase.execute({
      name,
      slug: parsedSlug,
    });

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "product-category",
      resourceId: productCategory.id,
    });

    return res.status(201).send({
      productCategory,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ProductCategoryAlreadyExistsError) {
      return res.status(409).send({ message: error.message });
    }

    throw error;
  }
}
