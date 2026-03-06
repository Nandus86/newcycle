import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePostDeleteUseCase } from "@/use-cases/factories/posts/make-post-delete-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function postsDeleteController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = postParamsSchema.parse(req.params);

    const postDeleteUseCase = makePostDeleteUseCase();

    await postDeleteUseCase.execute(id);

    await registerAuditLog(req, {
      action: "DELETE",
      resourceType: "post",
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
