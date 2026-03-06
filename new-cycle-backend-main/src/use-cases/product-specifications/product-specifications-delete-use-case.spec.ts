import { describe, it, expect, beforeEach } from "vitest";
import { ProductSpecificationDeleteUseCase } from "./product-specifications-delete-use-case.ts";
import { InMemoryProductSpecificationsRepository } from "@/repositories/in-memory/in-memory-product-specification-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { Prisma } from "@prisma/client";

describe("Product Specifications Delete Use Case", () => {
  let productSpecificationRepository: InMemoryProductSpecificationsRepository;
  let sut: ProductSpecificationDeleteUseCase;

  beforeEach(() => {
    productSpecificationRepository =
      new InMemoryProductSpecificationsRepository();
    sut = new ProductSpecificationDeleteUseCase(productSpecificationRepository);
  });

  it("should be able to delete a product specification", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    await sut.execute(productSpecification.id);

    const deletedProductSpecification =
      await productSpecificationRepository.findById(productSpecification.id);

    expect(deletedProductSpecification).toBeNull();
  });

  it("should not be able to delete a product specification that does not exist", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should verify that product specification exists before deleting", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-456",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    const existingSpec = await productSpecificationRepository.findById(
      productSpecification.id,
    );
    expect(existingSpec).not.toBeNull();

    await sut.execute(productSpecification.id);

    const deletedSpec = await productSpecificationRepository.findById(
      productSpecification.id,
    );
    expect(deletedSpec).toBeNull();
  });

  it("should not affect other specifications when deleting one", async () => {
    const firstSpecData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const secondSpecData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const firstSpec =
      await productSpecificationRepository.create(firstSpecData);
    const secondSpec =
      await productSpecificationRepository.create(secondSpecData);

    await sut.execute(firstSpec.id);

    const deletedFirstSpec = await productSpecificationRepository.findById(
      firstSpec.id,
    );
    expect(deletedFirstSpec).toBeNull();

    const existingSecondSpec = await productSpecificationRepository.findById(
      secondSpec.id,
    );
    expect(existingSecondSpec).not.toBeNull();
    expect(existingSecondSpec?.id).toBe(secondSpec.id);
    expect(existingSecondSpec?.key).toBe("Height");
    expect(existingSecondSpec?.value).toBe("50cm");
  });

  it("should throw ResourceNotFoundError with empty string id", async () => {
    await expect(sut.execute("")).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw ResourceNotFoundError with invalid uuid format", async () => {
    await expect(sut.execute("invalid-uuid-format")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should be able to delete specifications from different products", async () => {
    const firstProductSpecData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Color",
      value: "Red",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const secondProductSpecData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-2",
      key: "Color",
      value: "Blue",
      product: {
        connect: {
          id: "product-456",
        },
      },
    };

    const firstSpec =
      await productSpecificationRepository.create(firstProductSpecData);
    const secondSpec = await productSpecificationRepository.create(
      secondProductSpecData,
    );

    await sut.execute(firstSpec.id);

    const deletedFirstSpec = await productSpecificationRepository.findById(
      firstSpec.id,
    );
    expect(deletedFirstSpec).toBeNull();

    const existingSecondSpec = await productSpecificationRepository.findById(
      secondSpec.id,
    );
    expect(existingSecondSpec).not.toBeNull();
    expect(existingSecondSpec?.productId).toBe("product-456");
  });

  it("should handle deletion of already deleted specification gracefully", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Material",
      value: "Wood",
      product: {
        connect: {
          id: "product-789",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    await sut.execute(productSpecification.id);

    await expect(sut.execute(productSpecification.id)).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
