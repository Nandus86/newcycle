import { AuditLog, Prisma } from "@prisma/client";
import {
  type AuditLogPayload,
  type AuditLogsRepository,
} from "@/repositories/audit-logs-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryAuditLogsRepository implements AuditLogsRepository {
  public logs: AuditLogPayload[] = [];

  async create(data: Prisma.AuditLogCreateInput) {
    let userId: string | undefined;

    if (
      data.user &&
      typeof data.user === "object" &&
      "connect" in data.user &&
      data.user.connect
    ) {
      userId = data.user.connect.id;
    }

    const log: AuditLog = {
      id: data.id || randomUUID(),
      resourceType: data.resourceType as string,
      resourceId: data.resourceId as string,
      action: data.action as string,
      userId: userId || "unknown-user",
      createdAt: (data.createdAt as Date | undefined) || new Date(),
    };

    const logWithUser: AuditLogPayload = {
      ...log,
      user: {
        id: log.userId,
        name: "Unknown",
        email: "",
      },
    };

    this.logs.push(logWithUser);
    return log;
  }

  async findMany(
    where?: Prisma.AuditLogWhereInput,
    orderBy?: Prisma.AuditLogOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    let logs = [...this.logs];

    if (where) {
      logs = logs.filter((log) => {
        if (
          where.resourceType !== undefined &&
          !this.matchesStringFilter(
            log.resourceType,
            where.resourceType as string | Prisma.StringFilter<"AuditLog">,
          )
        ) {
          return false;
        }

        if (
          where.resourceId !== undefined &&
          !this.matchesStringFilter(
            log.resourceId,
            where.resourceId as string | Prisma.StringFilter<"AuditLog">,
          )
        ) {
          return false;
        }

        if (
          where.action !== undefined &&
          !this.matchesStringFilter(
            log.action,
            where.action as string | Prisma.StringFilter<"AuditLog">,
          )
        ) {
          return false;
        }

        if (
          where.userId !== undefined &&
          !this.matchesStringFilter(
            log.userId,
            where.userId as string | Prisma.StringFilter<"AuditLog">,
          )
        ) {
          return false;
        }

        return true;
      });
    }

    if (orderBy?.createdAt) {
      logs.sort((a, b) => {
        if (orderBy.createdAt === "desc") {
          return b.createdAt.getTime() - a.createdAt.getTime();
        }
        return a.createdAt.getTime() - b.createdAt.getTime();
      });
    }

    const start = skip || 0;
    const end = take ? start + take : undefined;

    return logs.slice(start, end);
  }

  async count(where?: Prisma.AuditLogWhereInput): Promise<number> {
    return (await this.findMany(where)).length;
  }

  private matchesStringFilter(
    value: string,
    filter: string | Prisma.StringFilter<"AuditLog">,
  ) {
    if (typeof filter === "string") {
      return value === filter;
    }

    if (filter.equals !== undefined && value !== filter.equals) return false;
    if (filter.contains && !value.includes(filter.contains)) return false;
    if (filter.startsWith && !value.startsWith(filter.startsWith)) return false;
    if (filter.endsWith && !value.endsWith(filter.endsWith)) return false;

    return true;
  }
}
