import type { Media } from "./media";
import type { PaginationMetadata } from "./common";

export interface PartnerLogo {
  id: string;
  name: string;
  mediaId: string;
  link: string | null;
  createdAt: string;
  updatedAt: string;
  media: Media;
}

export interface PartnerLogoListResponse {
  partnerLogos: PartnerLogo[];
  pagination: PaginationMetadata;
}

export interface PartnerLogoDetailResponse {
  partnerLogo: PartnerLogo;
}

export interface ListPartnerLogosInput {
  take?: number;
  skip?: number;
  orderByCreatedAt?: "asc" | "desc";
}
