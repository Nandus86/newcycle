import { makeAuditLogListUseCase } from "@/use-cases/factories/logs/make-audit-log-list-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import {
  AUDIT_ACTIONS,
  AUDIT_RESOURCE_TYPES,
} from "@/repositories/audit-logs-repository.ts";

export async function logsListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const logsListQuerySchema = z.object({
    resourceType: z.enum(AUDIT_RESOURCE_TYPES).optional(),
    resourceId: z.string().optional(),
    action: z.enum(AUDIT_ACTIONS).optional(),
    userId: z.string().uuid().optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const { resourceType, resourceId, action, userId, take, skip } =
      logsListQuerySchema.parse(req.query);

    const listUseCase = makeAuditLogListUseCase();

    const { logs, total } = await listUseCase.execute({
      resourceType,
      resourceId,
      action,
      userId,
      take,
      skip,
    });

    const pageSize = take || 20;
    const page = Math.floor((skip || 0) / pageSize) + 1;
    const totalPages = Math.ceil(total / pageSize);

    return res.status(200).send({
      logs,
      pagination: {
        total,
        page,
        pageSize,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    throw error;
  }
}
