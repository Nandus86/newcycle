import { Status, type Product, Prisma } from "@prisma/client";
import { ProductsRepository } from "@/repositories/products-repository.ts";
import { ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { SlugConflictError } from "../errors/slug-conflict-error.ts";

interface ProductUpdateInput {
  name?: string;
  slug?: string;
  status?: Status;
  isFeatured?: boolean;
  description?: string;
  shortDescription?: string;
  metaDescription?: string | null;
  metaTitle?: string | null;
  categoryId?: string | null;
  featuredImageId?: string | null;
  videoId?: string | null;
  galleryIds?: string[];
  specifications?: Array<{
    key: string;
    value: string;
  }>;
}

export class ProductUpdateUseCase {
  constructor(
    private productsRepository: ProductsRepository,
    private categoriesRepository: ProductCategoriesRepository,
    private mediaRepository: MediasRepository,
  ) {}

  async execute(id: string, data: ProductUpdateInput): Promise<Product> {
    const productExists = await this.productsRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    if (data.slug && data.slug !== productExists.slug) {
      const productWithSameSlug = await this.productsRepository.findBySlug(
        data.slug,
      );

      if (productWithSameSlug) {
        throw new SlugConflictError();
      }
    }

    if (data.categoryId !== undefined && data.categoryId !== null) {
      const category = await this.categoriesRepository.findById(
        data.categoryId,
      );

      if (!category) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.featuredImageId !== undefined && data.featuredImageId !== null) {
      const featuredImage = await this.mediaRepository.findById(
        data.featuredImageId,
      );

      if (!featuredImage) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.videoId !== undefined && data.videoId !== null) {
      const video = await this.mediaRepository.findById(data.videoId);

      if (!video) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.galleryIds !== undefined && data.galleryIds.length > 0) {
      const galleryImages = await Promise.all(
        data.galleryIds.map((id) => this.mediaRepository.findById(id)),
      );

      const invalidImages = galleryImages.some((image) => !image);

      if (invalidImages) {
        throw new ResourceNotFoundError();
      }
    }

    const updateData: Prisma.ProductUpdateInput = {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.shortDescription !== undefined && {
        shortDescription: data.shortDescription,
      }),
      ...(data.metaDescription !== undefined && {
        metaDescription: data.metaDescription,
      }),
      ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle }),
    };

    if (data.categoryId !== undefined) {
      updateData.category =
        data.categoryId === null
          ? { disconnect: true }
          : { connect: { id: data.categoryId } };
    }

    if (data.featuredImageId !== undefined) {
      updateData.featuredImage =
        data.featuredImageId === null
          ? { disconnect: true }
          : { connect: { id: data.featuredImageId } };
    }

    if (data.videoId !== undefined) {
      updateData.video =
        data.videoId === null
          ? { disconnect: true }
          : { connect: { id: data.videoId } };
    }

    if (data.galleryIds !== undefined) {
      updateData.gallery =
        data.galleryIds.length === 0
          ? { set: [] }
          : {
              set: [],
              connect: data.galleryIds.map((id) => ({ id })),
            };
    }

    if (data.specifications !== undefined) {
      updateData.specifications =
        data.specifications.length === 0
          ? { deleteMany: {} }
          : {
              deleteMany: {},
              create: data.specifications,
            };
    }

    const updatedProduct = await this.productsRepository.update(id, updateData);

    return updatedProduct;
  }
}
