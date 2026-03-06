import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ProductListComplementaryUseCase } from "./products-list-complementary-use-case.ts";
import { Status } from "@prisma/client";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Product List Complementary Use Case", () => {
  let productsRepository: InMemoryProductsRepository;
  let sut: ProductListComplementaryUseCase;

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductListComplementaryUseCase(productsRepository);
  });

  it("should list complementary products from the same category", async () => {
    await createProduct("base", "category-1");
    await createProduct("p-1", "category-1");
    await createProduct("p-2", "category-1");
    await createProduct("p-3", "category-2");

    const { products } = await sut.execute({
      productId: "base",
      take: 2,
    });

    expect(products).toHaveLength(2);
    expect(products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "p-1" }),
        expect.objectContaining({ id: "p-2" }),
      ]),
    );
    expect(products).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: "base" })]),
    );
  });

  it("should fill the list with products from other categories when there are not enough complementary ones", async () => {
    await createProduct("base", "category-1");
    await createProduct("p-1", "category-1");
    await createProduct("p-2", "category-2");
    await createProduct("p-3", "category-3");
    await createProduct("p-4", "category-4");

    const { products } = await sut.execute({
      productId: "base",
      take: 4,
    });

    expect(products).toHaveLength(4);
    expect(products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "p-1" }),
        expect.objectContaining({ id: "p-2" }),
        expect.objectContaining({ id: "p-3" }),
        expect.objectContaining({ id: "p-4" }),
      ]),
    );
  });

  it("should respect skip when assembling the complementary list", async () => {
    await createProduct("base", "category-1");

    for (let index = 1; index <= 3; index++) {
      await createProduct(`p-${index}`, "category-1");
    }

    const { products } = await sut.execute({
      productId: "base",
      take: 1,
      skip: 1,
    });

    expect(products).toHaveLength(1);
    expect(products[0]).toEqual(expect.objectContaining({ id: "p-2" }));
  });

  it("should filter complementary products by status when provided", async () => {
    await createProduct("base", "category-1");

    await productsRepository.create({
      id: "published-product",
      name: "Published product",
      slug: "published-product",
      description: "desc",
      shortDescription: "short",
      status: Status.PUBLISHED,
      category: {
        connect: { id: "category-1" },
      },
    });

    await productsRepository.create({
      id: "draft-product",
      name: "Draft product",
      slug: "draft-product",
      description: "desc",
      shortDescription: "short",
      status: Status.DRAFT,
      category: {
        connect: { id: "category-1" },
      },
    });

    const { products } = await sut.execute({
      productId: "base",
      take: 5,
      filters: {
        status: Status.PUBLISHED,
      },
    });

    expect(products).toHaveLength(1);
    expect(products[0]).toEqual(
      expect.objectContaining({ id: "published-product" }),
    );
  });

  it("should throw when the source product is not found", async () => {
    await expect(
      sut.execute({
        productId: "missing",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  async function createProduct(id: string, categoryId: string) {
    await productsRepository.create({
      id,
      name: `Product ${id}`,
      slug: `product-${id}`,
      description: "desc",
      shortDescription: "short",
      status: Status.PUBLISHED,
      category: {
        connect: { id: categoryId },
      },
    });
  }
});
