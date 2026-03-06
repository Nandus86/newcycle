export interface APIResponse<T = unknown> {
  success?: boolean;
  data?: T;
  message?: string;
  errors?: unknown[];
}

export interface PaginationMetadata {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type Status = "DRAFT" | "PUBLISHED";

export type CotationStatus =
  | "PENDING"
  | "SENT"
  | "RESPONDED"
  | "WON"
  | "LOST"
  | "SPAM";

export type MediaStatus = "PENDING" | "UPLOADED" | "ERROR";

export type MediaType = "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "OTHER";
