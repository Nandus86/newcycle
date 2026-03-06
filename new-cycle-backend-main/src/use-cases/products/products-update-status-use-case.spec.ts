import { beforeEach, describe, expect, it } from "vitest";
import { Status } from "@prisma/client";

import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ProductUpdateStatusUseCase } from "./products-update-status-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Update Product Status Use Case", () => {
  let productsRepository: InMemoryProductsRepository;
  let sut: ProductUpdateStatusUseCase;

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductUpdateStatusUseCase(productsRepository);
  });

  it("should update product status", async () => {
    const p = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      status: Status.DRAFT,
    });

    const updated = await sut.execute(p.id, Status.PUBLISHED);

    expect(updated.id).toBe(p.id);
    expect(updated.status).toBe(Status.PUBLISHED);
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    await expect(
      sut.execute("non-existent-id", Status.PUBLISHED),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
