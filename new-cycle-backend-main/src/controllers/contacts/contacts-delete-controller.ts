import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeContactDeleteUseCase } from "@/use-cases/factories/contacts/make-contact-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function contactsDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const contactsDeleteParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = contactsDeleteParamsSchema.parse(req.params);

    const deleteUseCase = makeContactDeleteUseCase();

    await deleteUseCase.execute(id);

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "contact",
      resourceId: id,
    });

    return res.status(204).send();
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
