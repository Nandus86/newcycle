import { Prisma, Product, Status } from "@prisma/client";
import { ProductsRepository, ProductPayload } from "../products-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryProductsRepository implements ProductsRepository {
  public products: Product[] = [];

  async create(data: Prisma.ProductCreateInput) {
    let categoryId: string | null = null;
    let featuredImageId: string | null = null;
    let videoId: string | null = null;

    if (data.category) {
      if (
        typeof data.category === "object" &&
        "connect" in data.category &&
        data.category.connect
      ) {
        categoryId = data.category.connect.id || null;
      }
    }

    // Verificar featuredImage
    if (data.featuredImage) {
      if (
        typeof data.featuredImage === "object" &&
        "connect" in data.featuredImage &&
        data.featuredImage.connect
      ) {
        featuredImageId = data.featuredImage.connect.id || null;
      }
    }

    // Verificar video
    if (data.video) {
      if (
        typeof data.video === "object" &&
        "connect" in data.video &&
        data.video.connect
      ) {
        videoId = data.video.connect.id || null;
      }
    }

    const product: Product = {
      id: data.id || randomUUID(),
      name: data.name,
      slug: data.slug,
      status: data.status || Status.DRAFT,
      isFeatured: data.isFeatured || false,
      description: data.description,
      shortDescription: data.shortDescription,
      metaDescription: data.metaDescription || null,
      metaTitle: data.metaTitle || null,
      videoId,
      categoryId,
      featuredImageId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.products.push(product);
    return product;
  }

  async update(id: string, data: Prisma.ProductUpdateInput) {
    const productIndex = this.products.findIndex(
      (product) => product.id === id,
    );

    if (productIndex === -1) {
      throw new Error("Product not found");
    }

    const currentProduct = this.products[productIndex];

    // Handle relationship updates
    let categoryId = currentProduct.categoryId;
    let featuredImageId = currentProduct.featuredImageId;
    let videoId = currentProduct.videoId;

    // Update categoryId
    if (data.category !== undefined) {
      if (
        typeof data.category === "object" &&
        "disconnect" in data.category &&
        data.category.disconnect
      ) {
        categoryId = null;
      } else if (
        typeof data.category === "object" &&
        "connect" in data.category &&
        data.category.connect
      ) {
        categoryId = data.category.connect.id || null;
      }
    }

    // Update featuredImageId
    if (data.featuredImage !== undefined) {
      if (
        typeof data.featuredImage === "object" &&
        "disconnect" in data.featuredImage &&
        data.featuredImage.disconnect
      ) {
        featuredImageId = null;
      } else if (
        typeof data.featuredImage === "object" &&
        "connect" in data.featuredImage &&
        data.featuredImage.connect
      ) {
        featuredImageId = data.featuredImage.connect.id || null;
      }
    }

    // Update videoId
    if (data.video !== undefined) {
      if (
        typeof data.video === "object" &&
        "disconnect" in data.video &&
        data.video.disconnect
      ) {
        videoId = null;
      } else if (
        typeof data.video === "object" &&
        "connect" in data.video &&
        data.video.connect
      ) {
        videoId = data.video.connect.id || null;
      }
    }

    const updatedProduct: Product = {
      ...currentProduct,
      name: (data.name as string) ?? currentProduct.name,
      slug: (data.slug as string) ?? currentProduct.slug,
      status: (data.status as Status) ?? currentProduct.status,
      isFeatured: (data.isFeatured as boolean) ?? currentProduct.isFeatured,
      description: (data.description as string) ?? currentProduct.description,
      shortDescription:
        (data.shortDescription as string) ?? currentProduct.shortDescription,
      metaDescription:
        data.metaDescription !== undefined
          ? (data.metaDescription as string | null)
          : currentProduct.metaDescription,
      metaTitle:
        data.metaTitle !== undefined
          ? (data.metaTitle as string | null)
          : currentProduct.metaTitle,
      categoryId,
      featuredImageId,
      videoId,
      updatedAt: new Date(),
    };

    this.products[productIndex] = updatedProduct;
    return updatedProduct;
  }

  async findMany(
    where?: Prisma.ProductWhereInput,
    orderBy?: Prisma.ProductOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<ProductPayload[]> {
    let products = this.products;

    if (where) {
      products = products.filter((product) => {
        if (
          where.id !== undefined &&
          !this.matchesStringFilter(
            product.id,
            where.id as string | Prisma.StringFilter<"Product">,
          )
        ) {
          return false;
        }

        if (where.name && !product.name.includes(where.name as string)) {
          return false;
        }

        if (where.slug && product.slug !== where.slug) {
          return false;
        }

        if (where.status && product.status !== where.status) {
          return false;
        }

        if (
          where.isFeatured !== undefined &&
          product.isFeatured !== where.isFeatured
        ) {
          return false;
        }

        if (where.categoryId && product.categoryId !== where.categoryId) {
          return false;
        }

        return true;
      });
    }

    if (orderBy) {
      products = products.sort((a, b) => {
        if (orderBy.name) {
          return (
            a.name.localeCompare(b.name) * (orderBy.name === "asc" ? 1 : -1)
          );
        }

        if (orderBy.createdAt) {
          const direction = orderBy.createdAt === "asc" ? 1 : -1;
          return (a.createdAt.getTime() - b.createdAt.getTime()) * direction;
        }

        if (orderBy.updatedAt) {
          const direction = orderBy.updatedAt === "asc" ? 1 : -1;
          return (a.updatedAt.getTime() - b.updatedAt.getTime()) * direction;
        }

        return 0;
      });
    }

    if (skip) {
      products = products.slice(skip);
    }

    if (take) {
      products = products.slice(0, take);
    }

    return products.map((product) => this.buildProductPayload(product));
  }

  async findById(id: string): Promise<ProductPayload | null> {
    const product = this.products.find((product) => product.id === id);

    if (!product) {
      return null;
    }

    return this.buildProductPayload(product);
  }

  async findBySlug(slug: string): Promise<ProductPayload | null> {
    const product = this.products.find((product) => product.slug === slug);

    if (!product) {
      return null;
    }

    return this.buildProductPayload(product);
  }

  async count(where?: Prisma.ProductWhereInput): Promise<number> {
    let products = this.products;

    if (where) {
      products = products.filter((product) => {
        if (
          where.id !== undefined &&
          !this.matchesStringFilter(
            product.id,
            where.id as string | Prisma.StringFilter<"Product">,
          )
        ) {
          return false;
        }

        if (where.name && !product.name.includes(where.name as string)) {
          return false;
        }

        if (where.slug && product.slug !== where.slug) {
          return false;
        }

        if (where.status && product.status !== where.status) {
          return false;
        }

        if (
          where.isFeatured !== undefined &&
          product.isFeatured !== where.isFeatured
        ) {
          return false;
        }

        if (where.categoryId && product.categoryId !== where.categoryId) {
          return false;
        }

        return true;
      });
    }

    return products.length;
  }

  async delete(id: string): Promise<void> {
    const productIndex = this.products.findIndex(
      (product) => product.id === id,
    );

    if (productIndex === -1) {
      throw new Error("Product not found");
    }

    this.products.splice(productIndex, 1);
  }

  private buildProductPayload(product: Product): ProductPayload {
    return {
      ...product,
      category: null,
      featuredImage: null,
      video: null,
      gallery: [],
    };
  }

  private matchesStringFilter(
    value: string,
    filter:
      | string
      | Prisma.StringFilter<"Product">
      | Prisma.NestedStringFilter<"Product">,
  ): boolean {
    if (typeof filter === "string") {
      return value === filter;
    }

    if (filter.equals !== undefined && value !== filter.equals) {
      return false;
    }

    if (filter.in && !filter.in.includes(value)) {
      return false;
    }

    if (filter.notIn && filter.notIn.includes(value)) {
      return false;
    }

    if (filter.not !== undefined) {
      return !this.matchesStringFilter(value, filter.not);
    }

    return true;
  }
}
