import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { ProductCategoryUpdateUseCase } from "./product-categories-update-use-case.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Product Categories Update Use Case", () => {
  let productCategoryRepository: ProductCategoriesRepository;
  let sut: ProductCategoryUpdateUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryUpdateUseCase(productCategoryRepository);
  });

  it("should be able to update a product category", async () => {
    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const updatedProductCategory = await sut.execute(productCategory.id, {
      name: "Updated Product Category",
      slug: "updated-product-category",
    });

    expect(updatedProductCategory.name).toEqual("Updated Product Category");
  });

  it("should be able to update a product category with same slug", async () => {
    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const updatedProductCategory = await sut.execute(productCategory.id, {
      name: "Updated Product Category 2",
      slug: "product-category",
    });

    expect(updatedProductCategory.name).toBe("Updated Product Category 2");
    expect(updatedProductCategory.slug).toBe("product-category");
    expect(updatedProductCategory.id).toBe(productCategory.id);
  });

  it("should not be able to update a product category that does not exist", async () => {
    await expect(
      sut.execute("non-existing-id", {
        name: "Updated Product Category",
        slug: "updated-product-category",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
