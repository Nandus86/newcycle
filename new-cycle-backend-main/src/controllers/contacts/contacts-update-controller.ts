import { makeContactUpdateUseCase } from "@/use-cases/factories/contacts/make-contact-update-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function contactsUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const contactsUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const contactsUpdateBodySchema = z.object({
    name: z.string(),
    phone: z.string(),
    email: z.email().optional(),
    address: z.string().optional(),
  });

  try {
    const { id } = contactsUpdateParamsSchema.parse(req.params);

    const { name, phone, email, address } = contactsUpdateBodySchema.parse(
      req.body,
    );

    const updateUseCase = makeContactUpdateUseCase();

    const contact = await updateUseCase.execute(id, {
      name,
      phone,
      email,
      address,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "contact",
      resourceId: contact.id,
    });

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
