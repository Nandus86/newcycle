import {
  type AuditAction,
  type AuditLogPayload,
  type AuditResourceType,
  type AuditLogsRepository,
} from "@/repositories/audit-logs-repository.ts";

interface AuditLogListInput {
  resourceType?: AuditResourceType;
  resourceId?: string;
  action?: AuditAction;
  userId?: string;
  take?: number;
  skip?: number;
}

interface AuditLogListOutput {
  logs: AuditLogPayload[];
  total: number;
}

export class AuditLogListUseCase {
  constructor(private auditLogsRepository: AuditLogsRepository) {}

  async execute({
    resourceType,
    resourceId,
    action,
    userId,
    take = 20,
    skip = 0,
  }: AuditLogListInput): Promise<AuditLogListOutput> {
    const where = {
      ...(resourceType && {
        resourceType: {
          equals: resourceType,
          mode: "insensitive",
        },
      }),
      ...(resourceId && {
        resourceId: {
          equals: resourceId,
        },
      }),
      ...(action && {
        action: {
          equals: action,
          mode: "insensitive",
        },
      }),
      ...(userId && {
        userId: {
          equals: userId,
        },
      }),
    };

    const [logs, total] = await Promise.all([
      this.auditLogsRepository.findMany(
        where,
        { createdAt: "desc" },
        take,
        skip,
      ),
      this.auditLogsRepository.count(where),
    ]);

    return { logs, total };
  }
}
