import type { FastifyRequest } from "fastify";
import { makeAuditLogRegisterUseCase } from "@/use-cases/factories/logs/make-audit-log-register-use-case.ts";
import {
  type AuditAction,
  type AuditResourceType,
} from "@/repositories/audit-logs-repository.ts";

interface RegisterAuditLogInput {
  resourceType: AuditResourceType;
  resourceId: string;
  action: AuditAction;
}

export async function registerAuditLog(
  req: FastifyRequest,
  { resourceType, resourceId, action }: RegisterAuditLogInput,
) {
  const userId = (req.user as { sub?: string } | undefined)?.sub;

  if (!userId) {
    return;
  }

  try {
    const registerUseCase = makeAuditLogRegisterUseCase();

    await registerUseCase.execute({
      userId,
      resourceType,
      resourceId,
      action,
    });
  } catch (error) {
    req.log.error(
      { err: error, resourceType, resourceId, action },
      "Failed to register audit log",
    );
  }
}
