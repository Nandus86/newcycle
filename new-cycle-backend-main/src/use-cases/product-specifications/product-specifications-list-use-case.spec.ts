import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryProductSpecificationsRepository } from "@/repositories/in-memory/in-memory-product-specification-repository.ts";
import { ProductSpecificationListUseCase } from "./product-specifications-list-use-case.ts";

describe("Product Specifications List Use Case", () => {
  let productSpecificationRepository: InMemoryProductSpecificationsRepository;
  let sut: ProductSpecificationListUseCase;

  beforeEach(() => {
    productSpecificationRepository =
      new InMemoryProductSpecificationsRepository();
    sut = new ProductSpecificationListUseCase(productSpecificationRepository);
  });

  it("should be able to list product specifications", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute();

    expect(result.productSpecifications).toHaveLength(2);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-1" }),
      expect.objectContaining({ id: "product-specification-2" }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should use default pagination values when not provided", async () => {
    for (let i = 1; i <= 15; i++) {
      await productSpecificationRepository.create({
        id: `product-specification-${i}`,
        key: `Key${i}`,
        value: `Value${i}`,
        product: {
          connect: {
            id: "product-123",
          },
        },
      });
    }

    const result = await sut.execute();

    expect(result.productSpecifications).toHaveLength(10);
    expect(result.total).toBe(15);
  });

  it("should be able to list product specifications with pagination", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-3",
      key: "Depth",
      value: "30cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute(undefined, undefined, 1, 1);

    expect(result.productSpecifications).toHaveLength(1);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-2" }),
    ]);
    expect(result.total).toBe(3);
  });

  it("should be able to list product specifications with order by key", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute(undefined, {
      key: "desc",
    });

    expect(result.productSpecifications[0].key).toEqual("Width");
    expect(result.productSpecifications[1].key).toEqual("Height");
    expect(result.total).toBe(2);
  });

  it("should be able to list product specifications with order by value", async () => {
    await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      order: 2,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      order: 1,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute(undefined, {
      value: "asc",
    });

    expect(result.productSpecifications[0].value).toEqual("100cm");
    expect(result.productSpecifications[1].value).toEqual("50cm");
    expect(result.total).toBe(2);
  });

  it("should be able to list product specifications ordered by custom order field", async () => {
    await productSpecificationRepository.create({
      id: "product-specification-1",
      key: "Width",
      value: "100cm",
      order: 2,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      order: 1,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-3",
      key: "Depth",
      value: "30cm",
      order: 3,
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute(undefined, {
      order: "asc",
    });

    expect(result.productSpecifications.map((spec) => spec.id)).toEqual([
      "product-specification-2",
      "product-specification-1",
      "product-specification-3",
    ]);
  });

  it("should be able to list product specifications with order by createdAt", async () => {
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

    await new Promise((resolve) => setTimeout(resolve, 10));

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

    const result = await sut.execute(undefined, {
      createdAt: "desc",
    });

    expect(result.productSpecifications[0].id).toEqual(secondSpec.id);
    expect(result.productSpecifications[1].id).toEqual(firstSpec.id);
    expect(result.total).toBe(2);
  });

  it("should be able to filter product specifications by key", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute({
      key: "Width",
    });

    expect(result.productSpecifications).toHaveLength(1);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-1", key: "Width" }),
    ]);
    expect(result.total).toBe(1);
  });

  it("should be able to filter product specifications by value", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    const result = await sut.execute({
      value: "50cm",
    });

    expect(result.productSpecifications).toHaveLength(1);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-2", value: "50cm" }),
    ]);
    expect(result.total).toBe(1);
  });

  it("should be able to filter product specifications by productId", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-456",
        },
      },
    });

    const result = await sut.execute({
      productId: "product-123",
    });

    expect(result.productSpecifications).toHaveLength(1);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({
        id: "product-specification-1",
        productId: "product-123",
      }),
    ]);
    expect(result.total).toBe(1);
  });

  it("should be able to combine filtering with pagination", async () => {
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

    await productSpecificationRepository.create({
      id: "product-specification-2",
      key: "Height",
      value: "50cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-3",
      key: "Depth",
      value: "30cm",
      product: {
        connect: {
          id: "product-123",
        },
      },
    });

    await productSpecificationRepository.create({
      id: "product-specification-4",
      key: "Color",
      value: "Red",
      product: {
        connect: {
          id: "product-456",
        },
      },
    });

    const result = await sut.execute(
      { productId: "product-123" },
      undefined,
      2,
      1,
    );

    expect(result.productSpecifications).toHaveLength(2);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-2" }),
      expect.objectContaining({ id: "product-specification-3" }),
    ]);
    expect(result.total).toBe(3);
  });

  it("should return empty array when no specifications match filter", async () => {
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

    const result = await sut.execute({
      key: "NonExistentKey",
    });

    expect(result.productSpecifications).toHaveLength(0);
    expect(result.productSpecifications).toEqual([]);
    expect(result.total).toBe(0);
  });

  it("should return empty array when repository is empty", async () => {
    const result = await sut.execute();

    expect(result.productSpecifications).toHaveLength(0);
    expect(result.productSpecifications).toEqual([]);
    expect(result.total).toBe(0);
  });

  it("should handle custom take and skip values correctly", async () => {
    for (let i = 1; i <= 5; i++) {
      await productSpecificationRepository.create({
        id: `product-specification-${i}`,
        key: `Key${i}`,
        value: `Value${i}`,
        product: {
          connect: {
            id: "product-123",
          },
        },
      });
    }

    const result = await sut.execute(undefined, undefined, 2, 2);

    expect(result.productSpecifications).toHaveLength(2);
    expect(result.productSpecifications).toEqual([
      expect.objectContaining({ id: "product-specification-3" }),
      expect.objectContaining({ id: "product-specification-4" }),
    ]);
    expect(result.total).toBe(5);
  });
});
