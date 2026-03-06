import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makeContactRegisterUseCase } from "@/use-cases/factories/contacts/make-contact-register-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export async function contactsRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const contactsRegisterBodySchema = z.object({
    name: z.string(),
    phone: z.string(),
    email: z.email().optional(),
    address: z.string().optional(),
  });

  try {
    const { name, phone, email, address } = contactsRegisterBodySchema.parse(
      req.body,
    );

    const contactsRegisterUseCase = makeContactRegisterUseCase();

    const contact = await contactsRegisterUseCase.execute({
      name,
      phone,
      email,
      address,
    });

    return res.status(201).send({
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
