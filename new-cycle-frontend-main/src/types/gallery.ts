import type { Media } from "./media";
import type { PaginationMetadata } from "./common";

export interface GalleryItem {
  id: string;
  name: string;
  mediaId: string;
  link: string | null;
  createdAt: string;
  updatedAt: string;
  media: Media;
}

export interface GalleryListResponse {
  galleryItems: GalleryItem[];
  pagination: PaginationMetadata;
}

export interface GalleryDetailResponse {
  galleryItem: GalleryItem;
}

export interface ListGalleryItemsInput {
  take?: number;
  skip?: number;
  orderByCreatedAt?: "asc" | "desc";
}
