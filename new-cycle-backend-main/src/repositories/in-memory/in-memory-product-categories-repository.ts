import { Prisma, type ProductCategory } from "@prisma/client";
import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";

export class InMemoryProductCategoriesRepository
  implements ProductCategoriesRepository
{
  public productCategories: ProductCategory[] = [];

  async create(data: Prisma.ProductCategoryCreateInput) {
    const productCategory = {
      id: data.id || "product-category-1",
      name: data.name as string,
      slug: data.slug as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.productCategories.push(productCategory);

    return productCategory;
  }

  async update(id: string, data: Prisma.ProductCategoryUpdateInput) {
    const productCategoryIndex = this.productCategories.findIndex(
      (productCategory) => productCategory.id === id,
    );

    if (productCategoryIndex === -1) {
      throw new Error("Product category not found");
    }

    const productCategory = {
      id: "product-category-1",
      name: data.name as string,
      slug: data.slug as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.productCategories[productCategoryIndex] = productCategory;

    return this.productCategories[productCategoryIndex];
  }

  async findMany(
    where?: Prisma.ProductCategoryWhereInput,
    orderBy?: Prisma.ProductCategoryOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    let productCategories = this.productCategories;

    if (where) {
      productCategories = productCategories.filter((productCategory) => {
        if (where.name && productCategory.name !== where.name) {
          return false;
        }

        return true;
      });
    }

    if (orderBy) {
      productCategories = productCategories.sort((a, b) => {
        if (orderBy.name) {
          return (
            a.name.localeCompare(b.name) * (orderBy.name === "asc" ? 1 : -1)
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
      productCategories = productCategories.slice(skip);
    }

    if (take) {
      productCategories = productCategories.slice(0, take);
    }

    return productCategories;
  }

  async findById(id: string) {
    const productCategory = this.productCategories.find(
      (productCategory) => productCategory.id === id,
    );

    if (!productCategory) {
      return null;
    }

    return productCategory;
  }

  async findBySlug(slug: string) {
    const productCategory = this.productCategories.find(
      (productCategory) => productCategory.slug === slug,
    );

    if (!productCategory) {
      return null;
    }

    return productCategory;
  }

  async count(where?: Prisma.ProductCategoryWhereInput): Promise<number> {
    let productCategories = this.productCategories;

    if (where) {
      productCategories = productCategories.filter((productCategory) => {
        if (where.name && productCategory.name !== where.name) {
          return false;
        }

        return true;
      });
    }

    return productCategories.length;
  }

  async delete(id: string) {
    const productCategoryIndex = this.productCategories.findIndex(
      (productCategory) => productCategory.id === id,
    );

    if (productCategoryIndex === -1) {
      throw new Error("Product category not found");
    }

    this.productCategories.splice(productCategoryIndex, 1);
  }
}
