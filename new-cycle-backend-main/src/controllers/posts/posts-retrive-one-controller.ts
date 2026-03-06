import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePostRetrieveOneUseCase } from "@/use-cases/factories/posts/make-post-retrieve-one-use-case.ts";
import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function postsRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postsRetrieveOneParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = postsRetrieveOneParamsSchema.parse(req.params);

    const postsRetrieveOneUseCase = makePostRetrieveOneUseCase();

    const post = await postsRetrieveOneUseCase.execute(id);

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
