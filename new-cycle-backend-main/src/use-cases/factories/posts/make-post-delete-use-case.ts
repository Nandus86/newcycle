import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostDeleteUseCase } from "@/use-cases/posts/posts-delete-use-case.ts";

export function makePostDeleteUseCase() {
  const postRepository = new PrismaPostsRepository();
  const postsDeleteUseCase = new PostDeleteUseCase(postRepository);

  return postsDeleteUseCase;
}
