import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makePostUpdateStatusUseCase } from "@/use-cases/factories/posts/make-post-update-status-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function postsUpdateStatusController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postsUpdateStatusParamsSchema = z.object({
    id: z.uuid(),
  });

  const postsUpdateStatusBodySchema = z.object({
    status: z.enum(["DRAFT", "PUBLISHED"]),
  });

  try {
    const { id } = postsUpdateStatusParamsSchema.parse(req.params);
    const { status } = postsUpdateStatusBodySchema.parse(req.body);

    const updateStatusUseCase = makePostUpdateStatusUseCase();

    const post = await updateStatusUseCase.execute(id, status);

    await registerAuditLog(req, {
      action: "STATUS_UPDATE",
      resourceType: "post",
      resourceId: post.id,
    });

    return res.status(200).send({
      post,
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
