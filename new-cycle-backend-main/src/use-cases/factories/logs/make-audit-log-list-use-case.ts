import { PrismaAuditLogsRepository } from "@/repositories/prisma/prisma-audit-logs-repository.ts";
import { AuditLogListUseCase } from "@/use-cases/logs/audit-log-list-use-case.ts";

export function makeAuditLogListUseCase() {
  const auditLogsRepository = new PrismaAuditLogsRepository();

  return new AuditLogListUseCase(auditLogsRepository);
}
