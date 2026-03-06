import type { PaginationMetadata } from "./common";

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategoriesListResponse {
  productCategories: ProductCategory[];
  pagination: PaginationMetadata;
}

export interface ProductCategoryDetailResponse {
  productCategory: ProductCategory;
}

export interface ListCategoriesInput {
  take?: number;
  skip?: number;
  name?: string;
  orderByName?: "asc" | "desc";
  orderByCreatedAt?: "asc" | "desc";
}
