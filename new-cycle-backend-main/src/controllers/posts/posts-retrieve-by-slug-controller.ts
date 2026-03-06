import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePostRetrieveBySlugUseCase } from "@/use-cases/factories/posts/make-post-retrieve-by-slug-use-case.ts";
import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function postsRetrieveBySlugController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postsRetrieveBySlugParamsSchema = z.object({
    slug: z.string(),
  });

  try {
    const { slug } = postsRetrieveBySlugParamsSchema.parse(req.params);
    const postsRetrieveBySlugUseCase = makePostRetrieveBySlugUseCase();
    const post = await postsRetrieveBySlugUseCase.execute(slug);

    return res.status(200).send({ post });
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
