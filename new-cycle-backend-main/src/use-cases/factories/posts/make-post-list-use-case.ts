import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostListUseCase } from "@/use-cases/posts/posts-list-use-case.ts";

export function makePostListUseCase() {
  const postRepository = new PrismaPostsRepository();
  const postsListUseCase = new PostListUseCase(postRepository);

  return postsListUseCase;
}
