import { beforeEach, describe, expect, it, vi } from "vitest";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { ProductDeleteUseCase } from "./products-delete-use-case.ts";

let productsRepository: InMemoryProductsRepository;
let sut: ProductDeleteUseCase;

describe("Delete Product Use Case", () => {
  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductDeleteUseCase(productsRepository);
  });

  it("should delete a product by id", async () => {
    const created = await productsRepository.create({
      name: "Product to delete",
      slug: "to-delete",
      description: "desc",
      shortDescription: "short",
    });

    await sut.execute(created.id);

    const found = await productsRepository.findById(created.id);
    expect(found).toBeNull();
  });

  it("should call repository.delete with the correct id", async () => {
    const p = await productsRepository.create({
      name: "Spy target",
      slug: "spy-target",
      description: "d",
      shortDescription: "s",
    });

    // If your repository method is named differently (e.g., remove/deleteById),
    // change the spy accordingly.
    const spy = vi.spyOn(productsRepository, "delete");

    await sut.execute(p.id);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(p.id);
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    await expect(sut.execute("non-existent-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
