import { describe, it, expect, beforeEach } from "vitest";
import { ProductRetrieveBySlugUseCase } from "./products-retrieve-by-slug-use-case.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Product Retrieve By Slug Use Case", () => {
  let repository: InMemoryProductsRepository;
  let sut: ProductRetrieveBySlugUseCase;

  beforeEach(() => {
    repository = new InMemoryProductsRepository();
    sut = new ProductRetrieveBySlugUseCase(repository);
  });

  it("should return the product when slug exists", async () => {
    const created = await repository.create({
      name: "Product Test",
      slug: "product-test",
      description: "Long description of Product Test",
      shortDescription: "Short description",
    });

    const result = await sut.execute("product-test");

    expect(result).toMatchObject({
      id: created.id,
      name: "Product Test",
      slug: "product-test",
      description: "Long description of Product Test",
      shortDescription: "Short description",
    });
  });

  it("should throw ResourceNotFoundError when product slug does not exist", async () => {
    await expect(sut.execute("non-existent-slug")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
