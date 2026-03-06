import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { ProductCategoryRetrieveOneUseCase } from "./product-categories-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Product Categories Retrieve One Use Case", () => {
  let productCategoryRepository: InMemoryProductCategoriesRepository;
  let sut: ProductCategoryRetrieveOneUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryRetrieveOneUseCase(productCategoryRepository);
  });

  it("should be able to retrieve a product category", async () => {
    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const productCategoryRetrieved = await sut.execute(productCategory.id);

    expect(productCategoryRetrieved).toEqual(productCategory);
  });

  it("should not be able to retrieve a product category that does not exist", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
