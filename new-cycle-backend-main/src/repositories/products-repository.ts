import { Prisma, type Product } from "@prisma/client";

export type ProductPayload = Product & {
  category: {
    id: string;
    name: string;
    slug: string;
    createdAt: Date;
    updatedAt: Date;
  } | null;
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
  video: {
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
  gallery: Array<{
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
  }>;
};

export interface ProductsRepository {
  create(data: Prisma.ProductCreateInput): Promise<Product>;
  findById(id: string): Promise<ProductPayload | null>;
  findBySlug(slug: string): Promise<ProductPayload | null>;
  findMany(
    where?: Prisma.ProductWhereInput,
    orderBy?: Prisma.ProductOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<ProductPayload[]>;
  count(where?: Prisma.ProductWhereInput): Promise<number>;
  update(id: string, data: Prisma.ProductUpdateInput): Promise<Product>;
  delete(id: string): Promise<void>;
}

export const productInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
      updatedAt: true,
    },
  },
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
  video: {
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
  gallery: {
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

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;
