import { describe, it, expect, beforeEach, vi } from "vitest";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ProductRetrieveOneUseCase } from "./products-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Product Retrieve One Use Case", () => {
  let repository: InMemoryProductsRepository;
  let sut: ProductRetrieveOneUseCase;

  beforeEach(() => {
    repository = new InMemoryProductsRepository();
    sut = new ProductRetrieveOneUseCase(repository);
  });

  it("should return the product when it exists", async () => {
    const created = await repository.create({
      name: "Product X",
      slug: "product-x",
      description: "Long description of Product X",
      shortDescription: "Short description",
      // optional meta fields may be omitted; repo should default them
    });

    const result = await sut.execute(created.id);

    expect(result).toMatchObject({
      id: created.id,
      name: "Product X",
      slug: "product-x",
      status: created.status,
      isFeatured: created.isFeatured,
      description: "Long description of Product X",
      shortDescription: "Short description",
      metaDescription: null,
      metaTitle: null,
      videoId: null,
      categoryId: null,
      featuredImageId: null,
    });

    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.updatedAt).toBeInstanceOf(Date);
  });

  it("should call repository.findById with the correct id", async () => {
    const spy = vi.spyOn(repository, "findById");

    const created = await repository.create({
      name: "Product Y",
      slug: "product-y",
      description: "Desc Y",
      shortDescription: "Short Y",
    });

    await sut.execute(created.id);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(created.id);
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    await expect(sut.execute("non-existent-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
