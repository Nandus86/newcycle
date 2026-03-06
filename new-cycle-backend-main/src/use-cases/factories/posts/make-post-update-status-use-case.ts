import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostsUpdateStatusUseCase } from "@/use-cases/posts/posts-update-status-use-case.ts";

export function makePostUpdateStatusUseCase() {
  const postRepository = new PrismaPostsRepository();

  const postsUpdateStatusUseCase = new PostsUpdateStatusUseCase(postRepository);

  return postsUpdateStatusUseCase;
}
