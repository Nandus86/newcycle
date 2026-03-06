import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeContactRetrieveOneUseCase } from "@/use-cases/factories/contacts/make-contact-retrieve-one-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function contactsRetrieveOneController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const contactsRetrieveOneParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = contactsRetrieveOneParamsSchema.parse(req.params);

    const contactsRetrieveOneUseCase = makeContactRetrieveOneUseCase();

    const contact = await contactsRetrieveOneUseCase.execute(id);

    return res.status(200).send({
      contact,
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
