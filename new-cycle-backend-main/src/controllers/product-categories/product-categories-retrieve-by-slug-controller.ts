import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductCategoryRetrieveBySlugUseCase } from "@/use-cases/factories/product-categories/make-product-category-retrieve-by-slug-use-case.ts";

export async function productCategoriesRetrieveBySlugController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const retrieveBySlugParamsSchema = z.object({
    slug: z.string(),
  });

  try {
    const { slug } = retrieveBySlugParamsSchema.parse(req.params);
    const productCategoryRetrieveBySlugUseCase =
      makeProductCategoryRetrieveBySlugUseCase();
    const productCategory =
      await productCategoryRetrieveBySlugUseCase.execute(slug);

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

    throw error;
  }
}
