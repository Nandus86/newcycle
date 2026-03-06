import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeBannerRetrieveOneUseCase } from "@/use-cases/factories/banners/make-banner-retrieve-one-use-case.ts";
import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function bannersRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const retrieveOneParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = retrieveOneParamsSchema.parse(req.params);

    const bannerRetrieveOneUseCase = makeBannerRetrieveOneUseCase();

    const banner = await bannerRetrieveOneUseCase.execute(id);

    return res.status(200).send({
      banner,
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
