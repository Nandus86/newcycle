import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { ProductCategoryRetrieveBySlugUseCase } from "./product-categories-retrieve-by-slug-use-case.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Product Categories Retrieve By Slug Use Case", () => {
  let productCategoryRepository: InMemoryProductCategoriesRepository;
  let sut: ProductCategoryRetrieveBySlugUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryRetrieveBySlugUseCase(productCategoryRepository);
  });

  it("should be able to retrieve a product category by slug", async () => {
    const productCategory = await productCategoryRepository.create({
      name: "Hydration Packs",
      slug: "hydration-packs",
    });

    const result = await sut.execute(productCategory.slug);

    expect(result).toEqual(productCategory);
  });

  it("should not be able to retrieve a product category with an unknown slug", async () => {
    await expect(
      sut.execute("non-existent-product-category"),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
