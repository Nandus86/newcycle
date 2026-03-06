import { describe, it, expect, beforeEach } from "vitest";
import { ProductSpecificationUpdateUseCase } from "./product-specifications-update-use-case.ts";
import { InMemoryProductSpecificationsRepository } from "@/repositories/in-memory/in-memory-product-specification-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { Prisma } from "@prisma/client";

describe("Product Specifications Update Use Case", () => {
  let productSpecificationRepository: InMemoryProductSpecificationsRepository;
  let sut: ProductSpecificationUpdateUseCase;

  beforeEach(() => {
    productSpecificationRepository =
      new InMemoryProductSpecificationsRepository();
    sut = new ProductSpecificationUpdateUseCase(productSpecificationRepository);
  });

  it("should be able to update a product specification", async () => {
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

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        key: "Updated Width",
        value: "150cm",
      },
    );

    expect(updatedProductSpecification.key).toEqual("Updated Width");
    expect(updatedProductSpecification.value).toEqual("150cm");
    expect(updatedProductSpecification.id).toBe(productSpecification.id);
    expect(updatedProductSpecification.productId).toBe("product-123");
  });

  it("should not be able to update a product specification that does not exist", async () => {
    await expect(
      sut.execute("non-existing-id", {
        key: "Updated Width",
        value: "150cm",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should update the updatedAt timestamp", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const originalUpdatedAt = productSpecification.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        value: "60cm",
      },
    );

    expect(updatedProductSpecification.updatedAt.getTime()).toBeGreaterThan(
      originalUpdatedAt.getTime(),
    );
  });

  it("should be able to update only the key", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        key: "Length",
      },
    );

    expect(updatedProductSpecification.key).toEqual("Length");
    expect(updatedProductSpecification.productId).toBe("product-123");
  });

  it("should be able to update only the value", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      order: 1,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        value: "200cm",
      },
    );

    expect(updatedProductSpecification.value).toEqual("200cm");
    expect(updatedProductSpecification.productId).toBe("product-123");
  });

  it("should be able to update only the order", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-10",
      key: "Width",
      value: "100cm",
      order: 1,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        order: 5,
      },
    );

    expect(updatedProductSpecification.order).toBe(5);
    expect(updatedProductSpecification.key).toBe("Width");
  });

  it("should be able to update the product connection", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        product: {
          connect: {
            id: "product-456",
          },
        },
      },
    );

    expect(updatedProductSpecification.productId).toBe("product-456");
    expect(updatedProductSpecification.key).toEqual("Width");
    expect(updatedProductSpecification.value).toEqual("100cm");
  });

  it("should be able to update all fields at once", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        key: "Dimensions",
        value: "150cm x 80cm",
        product: {
          connect: {
            id: "product-789",
          },
        },
      },
    );

    expect(updatedProductSpecification.key).toEqual("Dimensions");
    expect(updatedProductSpecification.value).toEqual("150cm x 80cm");
    expect(updatedProductSpecification.productId).toBe("product-789");
  });

  it("should handle empty update data gracefully", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const originalUpdatedAt = productSpecification.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {},
    );

    expect(updatedProductSpecification.key).toEqual("Width");
    expect(updatedProductSpecification.value).toEqual("100cm");
    expect(updatedProductSpecification.productId).toBe("product-123");

    expect(updatedProductSpecification.updatedAt.getTime()).toBeGreaterThan(
      originalUpdatedAt.getTime(),
    );
  });

  it("should not affect other specifications when updating one", async () => {
    const firstSpec = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const secondSpec = await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await sut.execute(firstSpec.id, {
      key: "Updated Width",
      value: "200cm",
    });

    const unchangedSpec = await productSpecificationRepository.findById(
      secondSpec.id,
    );

    expect(unchangedSpec?.key).toBe("Height");
    expect(unchangedSpec?.value).toBe("50cm");
    expect(unchangedSpec?.productId).toBe("product-123");
  });

  it("should handle special characters in updated values", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Description",
      value: "Basic description",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        value: "Premium product with 100% satisfaction & free shipping!",
      },
    );

    expect(updatedProductSpecification.value).toEqual(
      "Premium product with 100% satisfaction & free shipping!",
    );
  });

  it("should handle empty string values in updates", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Notes",
      value: "Some notes",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        value: "",
      },
    );

    expect(updatedProductSpecification.value).toBe("");
    expect(updatedProductSpecification.key).toBe("Notes");
  });

  it("should throw ResourceNotFoundError for empty string id", async () => {
    await expect(
      sut.execute("", {
        key: "Updated Key",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw ResourceNotFoundError for invalid uuid format", async () => {
    await expect(
      sut.execute("invalid-uuid-format", {
        key: "Updated Key",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should preserve createdAt when updating", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const originalCreatedAt = productSpecification.createdAt;

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        key: "Updated Width",
      },
    );

    expect(updatedProductSpecification.createdAt).toEqual(originalCreatedAt);
  });

  it("should work with numeric-like string values", async () => {
    const productSpecification = await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Model",
      value: "2023",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const updatedProductSpecification = await sut.execute(
      productSpecification.id,
      {
        value: "2024",
      },
    );

    expect(updatedProductSpecification.value).toBe("2024");
    expect(typeof updatedProductSpecification.value).toBe("string");
  });
});
