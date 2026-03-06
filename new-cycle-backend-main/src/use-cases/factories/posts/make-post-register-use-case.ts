import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { PostRegisterUseCase } from "@/use-cases/posts/posts-register-use-case.ts";

export function makePostRegisterUseCase() {
  const postRepository = new PrismaPostsRepository();
  const mediaRepository = new PrismaMediasRepository();
  const postsRegisterUseCase = new PostRegisterUseCase(
    postRepository,
    mediaRepository,
  );

  return postsRegisterUseCase;
}
