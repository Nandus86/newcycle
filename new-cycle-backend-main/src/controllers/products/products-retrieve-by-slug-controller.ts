import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductRetrieveBySlugUseCase } from "@/use-cases/factories/products/make-products-retrieve-by-slug-use-case.ts";
import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function productsRetrieveBySlugController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const retrieveBySlugParamsSchema = z.object({
    slug: z.string(),
  });

  try {
    const { slug } = retrieveBySlugParamsSchema.parse(req.params);
    const productRetrieveBySlugUseCase = makeProductRetrieveBySlugUseCase();
    const product = await productRetrieveBySlugUseCase.execute(slug);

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
