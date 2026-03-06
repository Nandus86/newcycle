import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { ProductCategoryListUseCase } from "./product-categories-list-use-case.ts";

describe("Product Categories List Use Case", () => {
  let productCategoryRepository: InMemoryProductCategoriesRepository;
  let sut: ProductCategoryListUseCase;

  beforeEach(() => {
    productCategoryRepository = new InMemoryProductCategoriesRepository();
    sut = new ProductCategoryListUseCase(productCategoryRepository);
  });

  it("should be able to list product categories", async () => {
    await productCategoryRepository.create({
      id: "product-category-1",
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await productCategoryRepository.create({
      id: "product-category-2",
      name: "Product Category 2",
      slug: "product-category-2",
    });

    const result = await sut.execute();

    expect(result.productCategories).toHaveLength(2);
    expect(result.productCategories).toEqual([
      expect.objectContaining({ id: "product-category-1" }),
      expect.objectContaining({ id: "product-category-2" }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should be able to list product categories with pagination", async () => {
    await productCategoryRepository.create({
      id: "product-category-1",
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await productCategoryRepository.create({
      id: "product-category-2",
      name: "Product Category 2",
      slug: "product-category-2",
    });

    await productCategoryRepository.create({
      id: "product-category-3",
      name: "Product Category 3",
      slug: "product-category-3",
    });

    const result = await sut.execute(undefined, undefined, 1, 1);

    expect(result.productCategories).toHaveLength(1);
    expect(result.productCategories).toEqual([
      expect.objectContaining({ id: "product-category-2" }),
    ]);
    expect(result.total).toBe(3);
  });

  it("should be able to list product categories with order by", async () => {
    await productCategoryRepository.create({
      id: "product-category-1",
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await productCategoryRepository.create({
      id: "product-category-2",
      name: "Product Category 2",
      slug: "product-category-2",
    });

    const result = await sut.execute(undefined, {
      name: "desc",
    });

    expect(result.productCategories[0].name).toEqual("Product Category 2");
    expect(result.productCategories[1].name).toEqual("Product Category 1");
    expect(result.total).toBe(2);
  });

  it("should be able to list product categories with search", async () => {
    await productCategoryRepository.create({
      id: "product-category-1",
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await productCategoryRepository.create({
      id: "product-category-2",
      name: "Product Category 2",
      slug: "product-category-2",
    });

    const result = await sut.execute(
      {
        name: "Product Category 1",
      },
      undefined,
      undefined,
      undefined,
    );

    expect(result.productCategories).toHaveLength(1);
    expect(result.productCategories).toEqual([
      expect.objectContaining({ id: "product-category-1" }),
    ]);
    expect(result.total).toBe(1);
  });
});
