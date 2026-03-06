import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostRetrieveOneUseCase } from "@/use-cases/posts/posts-retrieve-one-use-case.ts";

export function makePostRetrieveOneUseCase() {
  const postRepository = new PrismaPostsRepository();
  const postsRetrieveOneUseCase = new PostRetrieveOneUseCase(postRepository);

  return postsRetrieveOneUseCase;
}
