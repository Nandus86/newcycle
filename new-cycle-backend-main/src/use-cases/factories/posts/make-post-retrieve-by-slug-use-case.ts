import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostRetrieveBySlugUseCase } from "@/use-cases/posts/posts-retrieve-by-slug-use-case.ts";

export function makePostRetrieveBySlugUseCase() {
  const postRepository = new PrismaPostsRepository();
  const postsRetrieveBySlugUseCase = new PostRetrieveBySlugUseCase(
    postRepository,
  );

  return postsRetrieveBySlugUseCase;
}
