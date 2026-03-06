import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeGalleryRetrieveOneUseCase } from "@/use-cases/factories/gallery/make-gallery-retrieve-one-use-case.ts";
import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function galleryRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const retrieveOneParamsSchema = z.object({
    id: z.string().uuid(),
  });

  try {
    const { id } = retrieveOneParamsSchema.parse(req.params);

    const galleryRetrieveOneUseCase = makeGalleryRetrieveOneUseCase();

    const galleryItem = await galleryRetrieveOneUseCase.execute(id);

    return res.status(200).send({
      galleryItem,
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
