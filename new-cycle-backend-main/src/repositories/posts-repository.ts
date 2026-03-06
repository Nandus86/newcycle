import { Prisma, type Post } from "@prisma/client";

export type PostPayload = Post & {
  featuredImage: {
    id: string;
    url: string;
    mimeType: string;
    filename: string;
    size: string | null;
    width: number | null;
    height: number | null;
    title: string | null;
    description: string | null;
    altText: string | null;
  } | null;
};

export interface PostsRepository {
  create(data: Prisma.PostCreateInput): Promise<Post>;
  findById(id: string): Promise<PostPayload | null>;
  findBySlug(slug: string): Promise<PostPayload | null>;
  findMany(
    where?: Prisma.PostWhereInput,
    orderBy?: Prisma.PostOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<PostPayload[]>;
  count(where?: Prisma.PostWhereInput): Promise<number>;
  update(id: string, data: Prisma.PostUpdateInput): Promise<Post>;
  delete(id: string): Promise<void>;
}

export const postInclude = {
  featuredImage: {
    select: {
      id: true,
      url: true,
      mimeType: true,
      filename: true,
      size: true,
      width: true,
      height: true,
      title: true,
      description: true,
      altText: true,
    },
  },
};

export type PostWithRelations = Prisma.PostGetPayload<{
  include: typeof postInclude;
}>;
