import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeQuoteRetrieveOneUseCase } from "@/use-cases/factories/quotes/make-quote-retrieve-one-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function quotesRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const quotesRetrieveOneParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = quotesRetrieveOneParamsSchema.parse(req.params);

    const quotesRetrieveOneUseCase = makeQuoteRetrieveOneUseCase();

    const quote = await quotesRetrieveOneUseCase.execute(id);

    return res.status(200).send({
      quote,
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
