import type {
  PostsRepository,
  PostPayload,
} from "@/repositories/posts-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class PostRetrieveOneUseCase {
  constructor(private postRepository: PostsRepository) {}

  async execute(id: string): Promise<PostPayload> {
    const post = await this.postRepository.findById(id);

    if (!post) {
      throw new ResourceNotFoundError();
    }

    return post;
  }
}
