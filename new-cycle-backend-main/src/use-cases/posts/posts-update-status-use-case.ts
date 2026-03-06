import { type Post, type Status } from "@prisma/client";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { PostsRepository } from "@/repositories/posts-repository.ts";

export class PostsUpdateStatusUseCase {
  constructor(private postsRepository: PostsRepository) {}

  async execute(id: string, status: Status): Promise<Post> {
    const postsExists = await this.postsRepository.findById(id);

    if (!postsExists) {
      throw new ResourceNotFoundError();
    }

    const updatedPost = await this.postsRepository.update(id, { status });

    return updatedPost;
  }
}
