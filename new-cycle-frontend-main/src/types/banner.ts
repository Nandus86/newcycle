import type { Media } from "./media";
import type { PaginationMetadata } from "./common";

export interface Banner {
  id: string;
  mediaId: string;
  link: string | null;
  createdAt: string;
  updatedAt: string;
  media: Media;
}

export interface BannerListResponse {
  banners: Banner[];
  pagination: PaginationMetadata;
}

export interface BannerDetailResponse {
  banner: Banner;
}

export interface ListBannersInput {
  take?: number;
  skip?: number;
  orderByCreatedAt?: "asc" | "desc";
}
