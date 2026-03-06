import type { PaginationMetadata } from "./common";

export interface ProductSpecification {
  id: string;
  key: string;
  value: string;
  productId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface SpecificationFormItem {
  key: string;
  value: string;
  order?: number;
}

export interface ProductSpecificationsListResponse {
  productSpecifications: ProductSpecification[];
  pagination: PaginationMetadata;
}

export interface ProductSpecificationDetailResponse {
  specification: ProductSpecification;
}
