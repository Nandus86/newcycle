import { beforeEach, describe, expect, it } from "vitest";

import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ProductUpdateFeaturedUseCase } from "./products-update-featured-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Update Product Featured Use Case", () => {
  let productsRepository: InMemoryProductsRepository;
  let sut: ProductUpdateFeaturedUseCase;

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductUpdateFeaturedUseCase(productsRepository);
  });

  it("should update isFeatured flag", async () => {
    const p = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      isFeatured: false,
    });

    const updated = await sut.execute(p.id, true);

    expect(updated.id).toBe(p.id);
    expect(updated.isFeatured).toBe(true);
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    await expect(sut.execute("non-existent-id", true)).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
