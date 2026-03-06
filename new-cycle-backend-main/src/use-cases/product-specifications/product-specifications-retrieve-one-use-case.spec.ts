import { describe, it, expect, beforeEach } from "vitest";
import { ProductSpecificationRetrieveOneUseCase } from "./product-specifications-retrieve-one-use-case.ts";
import { InMemoryProductSpecificationsRepository } from "@/repositories/in-memory/in-memory-product-specification-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { Prisma } from "@prisma/client";

describe("Product Specifications Retrieve One Use Case", () => {
  let productSpecificationRepository: InMemoryProductSpecificationsRepository;
  let sut: ProductSpecificationRetrieveOneUseCase;

  beforeEach(() => {
    productSpecificationRepository =
      new InMemoryProductSpecificationsRepository();
    sut = new ProductSpecificationRetrieveOneUseCase(
      productSpecificationRepository,
    );
  });

  it("should be able to retrieve a product specification", async () => {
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

    const retrievedProductSpecification = await sut.execute(
      productSpecification.id,
    );

    expect(retrievedProductSpecification).toEqual(productSpecification);
    expect(retrievedProductSpecification.id).toBe("product-specification-1");
    expect(retrievedProductSpecification.key).toBe("Width");
    expect(retrievedProductSpecification.value).toBe("100cm");
    expect(retrievedProductSpecification.productId).toBe("product-123");
  });

  it("should not be able to retrieve a product specification that does not exist", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should throw ResourceNotFoundError for empty string id", async () => {
    await expect(sut.execute("")).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw ResourceNotFoundError for invalid uuid format", async () => {
    await expect(sut.execute("invalid-uuid-format")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should be able to retrieve different product specifications", async () => {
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
          id: "product-456",
        },
      },
    };

    const firstSpec =
      await productSpecificationRepository.create(firstSpecData);
    const secondSpec =
      await productSpecificationRepository.create(secondSpecData);

    const retrievedFirstSpec = await sut.execute(firstSpec.id);
    const retrievedSecondSpec = await sut.execute(secondSpec.id);

    expect(retrievedFirstSpec).toEqual(firstSpec);
    expect(retrievedFirstSpec.key).toBe("Width");
    expect(retrievedFirstSpec.productId).toBe("product-123");

    expect(retrievedSecondSpec).toEqual(secondSpec);
    expect(retrievedSecondSpec.key).toBe("Height");
    expect(retrievedSecondSpec.productId).toBe("product-456");
  });

  it("should return the exact object stored in repository", async () => {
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

    const createdSpec = await productSpecificationRepository.create(
      productSpecificationData,
    );

    const retrievedSpec = await sut.execute(createdSpec.id);

    expect(retrievedSpec).toBe(createdSpec);
    expect(retrievedSpec.createdAt).toEqual(createdSpec.createdAt);
    expect(retrievedSpec.updatedAt).toEqual(createdSpec.updatedAt);
  });

  it("should work with specifications that have special characters in values", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Description",
      value: "High-quality product with 100% satisfaction guarantee!",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    const retrievedSpec = await sut.execute(productSpecification.id);

    expect(retrievedSpec.value).toBe(
      "High-quality product with 100% satisfaction guarantee!",
    );
  });

  it("should work with specifications that have numeric-like string values", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Model",
      value: "2024",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    const retrievedSpec = await sut.execute(productSpecification.id);

    expect(retrievedSpec.value).toBe("2024");
    expect(typeof retrievedSpec.value).toBe("string");
  });

  it("should work with specifications that have empty string values", async () => {
    const productSpecificationData: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Notes",
      value: "",
      product: {
        connect: {
          id: "product-123",
        },
      },
    };

    const productSpecification = await productSpecificationRepository.create(
      productSpecificationData,
    );

    const retrievedSpec = await sut.execute(productSpecification.id);

    expect(retrievedSpec.value).toBe("");
    expect(retrievedSpec.key).toBe("Notes");
  });

  it("should maintain referential integrity when retrieving", async () => {
    const productId = "product-123";

    const spec1Data: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: productId,
        },
      },
    };

    const spec2Data: Prisma.ProductSpecificationCreateInput = {
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: productId,
        },
      },
    };

    await productSpecificationRepository.create(spec1Data);
    await productSpecificationRepository.create(spec2Data);

    const retrievedSpec1 = await sut.execute("product-specification-1");
    const retrievedSpec2 = await sut.execute("product-specification-2");

    expect(retrievedSpec1.productId).toBe(productId);
    expect(retrievedSpec2.productId).toBe(productId);

    expect(retrievedSpec1.id).not.toBe(retrievedSpec2.id);
    expect(retrievedSpec1.key).not.toBe(retrievedSpec2.key);
  });

  it("should not be affected by other specifications in repository", async () => {
    await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const targetSpec = await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-456",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-3",
      key: "Depth",
      value: "30cm",
      product: {
        connect: {
          id: "product-789",
        },
      },
    });

    const retrievedSpec = await sut.execute(targetSpec.id);

    expect(retrievedSpec).toEqual(targetSpec);
    expect(retrievedSpec.id).toBe("product-specification-2");
    expect(retrievedSpec.key).toBe("Height");
    expect(retrievedSpec.productId).toBe("product-456");
  });
});
