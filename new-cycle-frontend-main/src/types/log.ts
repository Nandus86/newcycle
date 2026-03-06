import type { PaginationMetadata } from "./common";
import type { User } from "./user";

export type AuditResourceType =
  | "user"
  | "product"
  | "product-category"
  | "product-specification"
  | "contact"
  | "media"
  | "post"
  | "quote"
  | "banner"
  | "gallery"
  | "partner-logo";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "STATUS_UPDATE"
  | "FEATURED_UPDATE";

export interface AuditLog {
  id: string;
  resourceType: AuditResourceType;
  resourceId: string;
  action: AuditAction;
  userId: string;
  createdAt: string;
  user?: Pick<User, "id" | "name" | "email">;
}

export interface AuditLogsListResponse {
  logs: AuditLog[];
  pagination: PaginationMetadata;
}

export interface ListAuditLogsInput {
  resourceType?: AuditResourceType;
  action?: AuditAction;
  resourceId?: string;
  userId?: string;
  take?: number;
  skip?: number;
}
