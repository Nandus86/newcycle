import { Prisma, Status, type Post, type Media } from "@prisma/client";
import type { PostsRepository, PostPayload } from "../posts-repository.ts";

export class InMemoryPostsRepository implements PostsRepository {
  public posts: Post[] = [];
  public medias: Media[] = []; // Simular medias para testes

  async create(data: Prisma.PostCreateInput) {
    const post = {
      id: data.id || "post-1",
      slug: data.slug || "post-1",
      title: data.title || "Post 01",
      content: data.content || "Lorem ipsum",
      metaDescription: data.metaDescription || "Lorem ipsum",
      metaTitle: data.metaTitle || "Lorem ipsum",
      status: data.status || Status.DRAFT,
      mediaId:
        typeof data.featuredImage === "object" &&
        data.featuredImage?.connect?.id
          ? data.featuredImage.connect.id
          : null,
      publishedAt: data.publishedAt || new Date(),
      createdAt: data.publishedAt || new Date(),
      updatedAt: data.publishedAt || new Date(),
    } as Post;

    this.posts.push(post);

    return post;
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    const postIndex = this.posts.findIndex((item) => item.id === id);

    if (postIndex === -1) {
      throw new Error("Post not found");
    }

    const post = {
      id: data.id || this.posts[postIndex].id,
      slug: data.slug || this.posts[postIndex].slug,
      title: data.title || this.posts[postIndex].title,
      content: data.content || this.posts[postIndex].content,
      metaTitle: data.metaTitle || this.posts[postIndex].title,
      metaDescription:
        data.metaDescription || this.posts[postIndex].metaDescription,
      status: data.status || this.posts[postIndex].status,
      mediaId:
        typeof data.featuredImage === "object" &&
        data.featuredImage?.connect?.id
          ? data.featuredImage.connect.id
          : this.posts[postIndex].mediaId,
      publishedAt: data.publishedAt || this.posts[postIndex].publishedAt,
      createdAt: data.createdAt || this.posts[postIndex].createdAt,
      updatedAt: data.updatedAt || new Date(),
    } as Post;

    this.posts[postIndex] = post;

    return this.posts[postIndex];
  }

  async findMany(
    where?: Prisma.PostWhereInput,
    orderBy?: Prisma.PostOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<PostPayload[]> {
    let posts = this.posts;

    if (where) {
      posts = posts.filter((post) => {
        if (where.title && post.title !== where.title) {
          return false;
        }

        return true;
      });
    }

    if (orderBy) {
      posts = posts.sort((a, b) => {
        if (orderBy.title) {
          return (
            a.title.localeCompare(b.title) * (orderBy.title === "asc" ? 1 : -1)
          );
        }

        if (orderBy.createdAt) {
          return a.createdAt.getTime() - b.createdAt.getTime();
        }

        if (orderBy.updatedAt) {
          return a.updatedAt.getTime() - b.updatedAt.getTime();
        }

        return 0;
      });
    }

    if (skip) {
      posts = posts.slice(skip);
    }

    if (take) {
      posts = posts.slice(0, take);
    }

    // Adicionar featuredImage aos posts com campos limitados
    return posts.map((post) => ({
      ...post,
      featuredImage: post.mediaId
        ? this.findLimitedMediaById(post.mediaId)
        : null,
    }));
  }

  async findById(id: string): Promise<PostPayload | null> {
    const post = this.posts.find((post) => post.id === id);

    if (!post) {
      return null;
    }

    return {
      ...post,
      featuredImage: post.mediaId
        ? this.findLimitedMediaById(post.mediaId)
        : null,
    };
  }

  async findBySlug(slug: string): Promise<PostPayload | null> {
    const post = this.posts.find((post) => post.slug === slug);

    if (!post) {
      return null;
    }

    return {
      ...post,
      featuredImage: post.mediaId
        ? this.findLimitedMediaById(post.mediaId)
        : null,
    };
  }

  async count(where?: Prisma.PostWhereInput): Promise<number> {
    let posts = this.posts;

    if (where) {
      posts = posts.filter((post) => {
        if (where.title && post.title !== where.title) {
          return false;
        }

        return true;
      });
    }

    return posts.length;
  }

  async delete(id: string) {
    const postIndex = this.posts.findIndex((post) => post.id === id);

    if (postIndex === -1) {
      throw new Error("Post not found");
    }

    this.posts.splice(postIndex, 1);
  }

  // Método auxiliar para simular busca de media com campos limitados
  private findLimitedMediaById(id: string): PostPayload["featuredImage"] {
    // Retorna apenas os campos necessários definidos no tipo PostPayload
    return {
      id,
      url: `https://example.com/media/${id}`,
      mimeType: "image/jpeg",
      filename: "test.jpg",
      size: "1024",
      width: 800,
      height: 600,
      title: "Test Image",
      description: "Test Description",
      altText: "Test Alt Text",
    };
  }
}
