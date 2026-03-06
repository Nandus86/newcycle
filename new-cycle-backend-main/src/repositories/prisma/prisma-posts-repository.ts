import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import {
  postInclude,
  type PostsRepository,
  type PostPayload,
} from "../posts-repository.ts";
import { transformPostToPayload } from "@/utils/transform-post-payload.ts";

export class PrismaPostsRepository implements PostsRepository {
  async create(data: Prisma.PostCreateInput) {
    const post = await prisma.post.create({
      data,
    });

    return post;
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    const post = await prisma.post.update({
      where: {
        id,
      },
      data,
    });

    return post;
  }

  async findMany(
    where?: Prisma.PostWhereInput,
    orderBy?: Prisma.PostOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<PostPayload[]> {
    const posts = await prisma.post.findMany({
      where,
      orderBy,
      take,
      skip,
      include: postInclude,
    });

    return posts.map(transformPostToPayload);
  }

  async findById(id: string): Promise<PostPayload | null> {
    const post = await prisma.post.findUnique({
      where: {
        id,
      },
      include: postInclude,
    });

    if (!post) {
      return null;
    }

    return transformPostToPayload(post);
  }

  async findBySlug(slug: string): Promise<PostPayload | null> {
    const post = await prisma.post.findUnique({
      where: {
        slug,
      },
      include: postInclude,
    });

    if (!post) {
      return null;
    }

    return transformPostToPayload(post);
  }

  async count(where?: Prisma.PostWhereInput): Promise<number> {
    return await prisma.post.count({ where });
  }

  async delete(id: string) {
    await prisma.post.delete({
      where: {
        id,
      },
    });
  }
}
