import { PrismaAuditLogsRepository } from "@/repositories/prisma/prisma-audit-logs-repository.ts";
import { AuditLogRegisterUseCase } from "@/use-cases/logs/audit-log-register-use-case.ts";

export function makeAuditLogRegisterUseCase() {
  const auditLogsRepository = new PrismaAuditLogsRepository();

  return new AuditLogRegisterUseCase(auditLogsRepository);
}
