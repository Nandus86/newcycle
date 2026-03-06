import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import {
  type AuditLogsRepository,
  auditLogInclude,
} from "@/repositories/audit-logs-repository.ts";

export class PrismaAuditLogsRepository implements AuditLogsRepository {
  async create(data: Prisma.AuditLogCreateInput) {
    const log = await prisma.auditLog.create({
      data,
    });

    return log;
  }

  async findMany(
    where?: Prisma.AuditLogWhereInput,
    orderBy?: Prisma.AuditLogOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy,
      take,
      skip,
      include: auditLogInclude,
    });

    return logs;
  }

  async count(where?: Prisma.AuditLogWhereInput): Promise<number> {
    return await prisma.auditLog.count({ where });
  }
}
