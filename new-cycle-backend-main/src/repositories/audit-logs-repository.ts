import { Prisma, type AuditLog } from "@prisma/client";

export const auditLogInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

export type AuditLogPayload = Prisma.AuditLogGetPayload<{
  include: typeof auditLogInclude;
}>;

export const AUDIT_RESOURCE_TYPES = [
  "user",
  "product",
  "product-category",
  "product-specification",
  "contact",
  "media",
  "post",
  "quote",
  "banner",
  "partner-logo",
  "gallery",
] as const;

export const AUDIT_ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "STATUS_UPDATE",
  "FEATURED_UPDATE",
] as const;

export type AuditResourceType = (typeof AUDIT_RESOURCE_TYPES)[number];
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export interface AuditLogsRepository {
  create(data: Prisma.AuditLogCreateInput): Promise<AuditLog>;
  findMany(
    where?: Prisma.AuditLogWhereInput,
    orderBy?: Prisma.AuditLogOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<AuditLogPayload[]>;
  count(where?: Prisma.AuditLogWhereInput): Promise<number>;
}
