import { Status, type Product } from "@prisma/client";
import { ProductsRepository } from "@/repositories/products-repository.ts";
import { ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { SlugConflictError } from "../errors/slug-conflict-error.ts";

interface ProductRegisterInput {
  name: string;
  slug: string;
  status?: Status;
  isFeatured?: boolean;
  description: string;
  shortDescription: string;
  metaDescription?: string;
  metaTitle?: string;
  categoryId?: string;
  featuredImageId?: string;
  videoId?: string;
  galleryIds?: string[];
  specifications?: Array<{
    key: string;
    value: string;
  }>;
}

export class ProductRegisterUseCase {
  constructor(
    private productsRepository: ProductsRepository,
    private categoriesRepository: ProductCategoriesRepository,
    private mediaRepository: MediasRepository,
  ) {}

  async execute(data: ProductRegisterInput): Promise<Product> {
    const productWithSameSlug = await this.productsRepository.findBySlug(
      data.slug,
    );

    if (productWithSameSlug) {
      throw new SlugConflictError();
    }

    if (data.categoryId) {
      const category = await this.categoriesRepository.findById(
        data.categoryId,
      );

      if (!category) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.featuredImageId) {
      const featuredImage = await this.mediaRepository.findById(
        data.featuredImageId,
      );

      if (!featuredImage) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.videoId) {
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

    const product = await this.productsRepository.create({
      name: data.name,
      slug: data.slug,
      status: data.status || Status.DRAFT,
      isFeatured: data.isFeatured || false,
      description: data.description,
      shortDescription: data.shortDescription,
      metaDescription: data.metaDescription,
      metaTitle: data.metaTitle,
      category: data.categoryId
        ? { connect: { id: data.categoryId } }
        : undefined,
      featuredImage: data.featuredImageId
        ? { connect: { id: data.featuredImageId } }
        : undefined,
      video: data.videoId ? { connect: { id: data.videoId } } : undefined,
      gallery:
        data.galleryIds !== undefined && data.galleryIds?.length > 0
          ? { connect: data.galleryIds.map((id) => ({ id })) }
          : undefined,
      specifications:
        data.specifications !== undefined && data.specifications?.length > 0
          ? { create: data.specifications }
          : undefined,
    });

    return product;
  }
}
