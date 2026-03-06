import type {
  PostsRepository,
  PostPayload,
} from "@/repositories/posts-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class PostRetrieveBySlugUseCase {
  constructor(private postRepository: PostsRepository) {}

  async execute(slug: string): Promise<PostPayload> {
    const post = await this.postRepository.findBySlug(slug);

    if (!post) {
      throw new ResourceNotFoundError();
    }

    return post;
  }
}
