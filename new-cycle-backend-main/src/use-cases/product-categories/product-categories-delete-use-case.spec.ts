import { describe, it, expect, beforeEach } from "vitest";
import { ProductCategoryDeleteUseCase } from "./product-categories-delete-use-case.ts";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Product Categories Delete Use Case", () => {
  let productCategoryRepository: InMemoryProductCategoriesRepository;
  let sut: ProductCategoryDeleteUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryDeleteUseCase(productCategoryRepository);
  });

  it("should be able to delete a product category", async () => {
    await productCategoryRepository.create({
      id: "product-category-1",
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await sut.execute("product-category-1");

    const productCategory =
      await productCategoryRepository.findById("product-category-1");

    expect(productCategory).toBeNull();
  });

  it("should not be able to delete a product category that does not exist", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
