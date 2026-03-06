import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { PostsRepository } from "@/repositories/posts-repository.ts";

export class PostDeleteUseCase {
  constructor(private postRepository: PostsRepository) {}

  async execute(id: string) {
    const postExists = await this.postRepository.findById(id);

    if (!postExists) {
      throw new ResourceNotFoundError();
    }

    await this.postRepository.delete(id);
  }
}
