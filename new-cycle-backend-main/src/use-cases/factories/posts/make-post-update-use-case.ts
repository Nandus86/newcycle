import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostUpdateUseCase } from "@/use-cases/posts/posts-update-use-case.ts";

export function makePostUpdateUseCase() {
  const postRepository = new PrismaPostsRepository();
  const postsUpdateUseCase = new PostUpdateUseCase(postRepository);

  return postsUpdateUseCase;
}
