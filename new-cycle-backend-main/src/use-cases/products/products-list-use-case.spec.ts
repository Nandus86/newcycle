import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ProductListUseCase } from "./products-list-use-case.ts";

describe("Products List Use Case", () => {
  let productsRepository: InMemoryProductsRepository;
  let sut: ProductListUseCase;

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductListUseCase(productsRepository);
  });

  it("should be able to list products (default take=10, skip=0)", async () => {
    for (let i = 1; i <= 12; i++) {
      await productsRepository.create({
        id: `product-${i}`,
        name: `Product ${i}`,
        slug: `product-${i}`,
        description: `Description ${i}`,
        shortDescription: `Short ${i}`,
      });
    }

    const result = await sut.execute();

    expect(result.products).toHaveLength(10);
    // ordem padrão segue a inserção do repositório in-memory
    expect(result.products[0]).toEqual(
      expect.objectContaining({ id: "product-1" }),
    );
    expect(result.products[9]).toEqual(
      expect.objectContaining({ id: "product-10" }),
    );
    expect(result.total).toBe(12);
  });

  it("should be able to paginate products with take and skip", async () => {
    for (let i = 1; i <= 4; i++) {
      await productsRepository.create({
        id: `product-${i}`,
        name: `Product ${i}`,
        slug: `product-${i}`,
        description: `Description ${i}`,
        shortDescription: `Short ${i}`,
      });
    }

    const result = await sut.execute(undefined, undefined, 2, 2);

    expect(result.products).toHaveLength(2);
    expect(result.products).toEqual([
      expect.objectContaining({ id: "product-3" }),
      expect.objectContaining({ id: "product-4" }),
    ]);
    expect(result.total).toBe(4);
  });
});
