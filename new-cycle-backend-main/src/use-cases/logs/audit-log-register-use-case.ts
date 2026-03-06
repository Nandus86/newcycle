import {
  type AuditAction,
  type AuditLogsRepository,
  type AuditResourceType,
} from "@/repositories/audit-logs-repository.ts";

interface AuditLogRegisterInput {
  userId: string;
  resourceType: AuditResourceType;
  resourceId: string;
  action: AuditAction;
}

export class AuditLogRegisterUseCase {
  constructor(private auditLogsRepository: AuditLogsRepository) {}

  async execute(data: AuditLogRegisterInput) {
    const log = await this.auditLogsRepository.create({
      resourceType: data.resourceType,
      resourceId: data.resourceId,
      action: data.action,
      user: {
        connect: {
          id: data.userId,
        },
      },
    });

    return log;
  }
}
