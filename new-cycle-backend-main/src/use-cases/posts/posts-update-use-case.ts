import { Prisma } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { PostsRepository } from "@/repositories/posts-repository.ts";
import { sanitizeRichText } from "@/utils/sanitize-rich-text.ts";
import { PostAlreadyExistsError } from "../errors/post-already-exists-error.ts";

export class PostUpdateUseCase {
  constructor(private postRepository: PostsRepository) {}

  async execute(id: string, data: Prisma.PostUpdateInput) {
    const postExists = await this.postRepository.findById(id);

    if (!postExists) {
      throw new ResourceNotFoundError();
    }

    if (data.slug && data.slug !== postExists.slug) {
      const postWithSameSlug = await this.postRepository.findBySlug(
        data.slug as string,
      );

      if (postWithSameSlug) {
        throw new PostAlreadyExistsError();
      }
    }

    const sanitazedContent = data.content
      ? sanitizeRichText(data.content as string)
      : data.content;

    const post = await this.postRepository.update(id, {
      ...data,
      content: sanitazedContent,
    });

    return post;
  }
}
