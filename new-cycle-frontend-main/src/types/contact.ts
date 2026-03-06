import type { PaginationMetadata } from "./common";

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactsListResponse {
  contacts: Contact[];
  pagination: PaginationMetadata;
}

export interface ContactDetailResponse {
  contact: Contact;
}

export interface ListContactsInput {
  take?: number;
  skip?: number;
  name?: string;
  orderByName?: "asc" | "desc";
  orderByCreatedAt?: "asc" | "desc";
}
