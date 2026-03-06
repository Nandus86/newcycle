import type { Status, PaginationMetadata } from "./common";
import type { ProductCategory } from "./category";
import type { SpecificationFormItem } from "./specification";
import type { MediaIncludes, Media } from "./media";

export interface Product {
  id: string;
  name: string;
  slug: string;
  status: Status;
  isFeatured: boolean;
  description: string;
  shortDescription: string;
  metaDescription: string | null;
  metaTitle: string | null;
  createdAt: string;
  updatedAt: string;
  category?: ProductCategory;
  specifications?: SpecificationFormItem[];
  video?: MediaIncludes;
  gallery?: MediaIncludes[];
  featuredImage?: MediaIncludes;
}

export interface ProductIncludes {
  id: string;
  name: string;
  slug: string;
}

export interface ProductsListResponse {
  products: Product[];
  pagination: PaginationMetadata;
}

export interface ProductDetailResponse {
  product: Product;
}

export interface ProductFilters {
  name?: string;
  categoryId?: string;
  status?: Status;
  isFeatured?: boolean;
}

export interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  status: Status;
  isFeatured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  categoryId?: string;
  featuredImage?: Media | null;
  video?: Media | null;
  gallery?: Media[];
  specifications?: SpecificationFormItem[];
}
