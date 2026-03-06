import type {
  PostPayload,
  PostWithRelations,
} from "@/repositories/posts-repository.ts";

export function transformPostToPayload(post: PostWithRelations): PostPayload {
  return {
    ...post,
    featuredImage: post.featuredImage,
  };
}
