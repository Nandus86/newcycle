import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeMediaRetrieveOneUseCase } from "@/use-cases/factories/medias/make-medias-retrieve-one-use-case.ts";

export async function mediasRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = mediaParamsSchema.parse(req.params);

    const mediaRetrieveOneUseCase = makeMediaRetrieveOneUseCase();

    const media = await mediaRetrieveOneUseCase.execute(id);

    return res.status(200).send({
      media,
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
