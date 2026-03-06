import type { Status, PaginationMetadata } from "./common";
import type { Media } from "./media";

export interface Post {
  id: string;
  title: string;
  content: string;
  slug: string;
  status: Status;
  mediaId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  featuredImage?: Media;
}

export interface PostsListResponse {
  posts: Post[];
  pagination: PaginationMetadata;
}

export interface PostDetailResponse {
  post: Post;
}
