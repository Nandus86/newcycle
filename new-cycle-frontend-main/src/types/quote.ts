import type { CotationStatus, PaginationMetadata } from "./common";
import type { Contact } from "./contact";
import type { ProductIncludes } from "./product";

export interface QuoteItem {
  id: string;
  product?: ProductIncludes;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Quote {
  id: string;
  status: CotationStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  contact?: Contact;
  items?: QuoteItem[];
}

export interface QuotesListResponse {
  quotes: Quote[];
  pagination: PaginationMetadata;
}

export interface QuoteDetailResponse {
  quote: Quote;
}
