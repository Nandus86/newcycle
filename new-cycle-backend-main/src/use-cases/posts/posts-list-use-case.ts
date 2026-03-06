import type { PostsRepository } from "@/repositories/posts-repository.ts";
import { Prisma } from "@prisma/client";

export class PostListUseCase {
  constructor(private postRepository: PostsRepository) {}

  async execute(
    where?: Prisma.PostWhereInput,
    orderBy?: Prisma.PostOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [posts, total] = await Promise.all([
      this.postRepository.findMany(where, orderBy, take, skip),
      this.postRepository.count(where),
    ]);

    return { posts, total };
  }
}
