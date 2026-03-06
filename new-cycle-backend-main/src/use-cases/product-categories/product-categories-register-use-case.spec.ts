import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { ProductCategoryRegisterUseCase } from "./product-categories-register-use-case.ts";
import { ProductCategoryAlreadyExistsError } from "../errors/product-category-already-exists-error.ts";

describe("Product Categories Register Use Case", () => {
  let productCategoryRepository: InMemoryProductCategoriesRepository;
  let sut: ProductCategoryRegisterUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryRegisterUseCase(productCategoryRepository);
  });

  it("should be able to register a product category", async () => {
    const productCategory = await sut.execute({
      name: "Product Category",
      slug: "product-category",
    });

    expect(productCategory.id).toEqual(expect.any(String));
  });

  it("should not be able to register a product category with same slug", async () => {
    await sut.execute({
      name: "Product Category",
      slug: "product-category",
    });

    await expect(
      sut.execute({
        name: "Product Category",
        slug: "product-category",
      }),
    ).rejects.toBeInstanceOf(ProductCategoryAlreadyExistsError);
  });
});
