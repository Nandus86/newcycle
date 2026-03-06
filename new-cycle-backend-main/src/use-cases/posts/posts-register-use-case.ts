import type { PostsRepository } from "@/repositories/posts-repository.ts";
import { PostAlreadyExistsError } from "../errors/post-already-exists-error.ts";
import { sanitizeRichText } from "@/utils/sanitize-rich-text.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { MediaNotFoundError } from "../errors/media-not-found-error.ts";

export interface PostRegisterInput {
  id?: string;
  title: string;
  content: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED";
  mediaId?: string | null;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: Date;
}

export class PostRegisterUseCase {
  constructor(
    private postRepository: PostsRepository,
    private mediaRepository: MediasRepository,
  ) {}

  async execute(data: PostRegisterInput) {
    const postWithSameSlug = await this.postRepository.findBySlug(data.slug);

    if (postWithSameSlug) {
      throw new PostAlreadyExistsError();
    }

    if (data.mediaId) {
      const media = await this.mediaRepository.findById(data.mediaId);

      if (!media) {
        throw new MediaNotFoundError();
      }
    }

    const sanitazedContent = data.content
      ? sanitizeRichText(data.content)
      : data.content;

    const post = await this.postRepository.create({
      ...data,
      content: sanitazedContent,
    });

    return post;
  }
}
