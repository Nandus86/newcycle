import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductSpecificationsRepository } from "@/repositories/in-memory/in-memory-product-specification-repository.ts";
import {
  ProductSpecificationRegisterUseCase,
  type ProductSpecificationRegisterInput,
} from "./product-specifications-register-use-case.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Product Specifications Register Use Case", () => {
  let productSpecificationRepository: InMemoryProductSpecificationsRepository;
  let productsRepository: InMemoryProductsRepository;
  let sut: ProductSpecificationRegisterUseCase;

  beforeEach(() => {
    productSpecificationRepository =
      new InMemoryProductSpecificationsRepository();
    productsRepository = new InMemoryProductsRepository();
    sut = new ProductSpecificationRegisterUseCase(
      productSpecificationRepository,
      productsRepository,
    );
  });

  it("should be able to register a product specification", async () => {
    // Primeiro criamos um produto
    const product = await productsRepository.create({
      name: "Test Product",
      slug: "test-product",
      description: "Test description",
      shortDescription: "Test short",
      status: "DRAFT",
    });

    const mockProductSpecificationData: ProductSpecificationRegisterInput = {
      key: "Width",
      value: "100cm",
      productId: product.id,
    };

    const productSpecification = await sut.execute(
      mockProductSpecificationData,
    );

    expect(productSpecification.id).toEqual(expect.any(String));
    expect(productSpecification.key).toBe("Width");
    expect(productSpecification.value).toBe("100cm");
    expect(productSpecification.productId).toBe(product.id);
    expect(productSpecification.createdAt).toEqual(expect.any(Date));
    expect(productSpecification.updatedAt).toEqual(expect.any(Date));
    expect(productSpecification.order).toBe(0);
  });

  it("should persist custom order when provided", async () => {
    const product = await productsRepository.create({
      name: "Ordered Product",
      slug: "ordered-product",
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const productSpecification = await sut.execute({
      key: "Material",
      value: "Inox",
      productId: product.id,
      order: 3,
    });

    expect(productSpecification.order).toBe(3);
  });

  it("should be able to register multiple specifications for the same product", async () => {
    // Criamos um produto
    const product = await productsRepository.create({
      name: "Test Product",
      slug: "test-product",
      description: "Test description",
      shortDescription: "Test short",
      status: "DRAFT",
    });

    const firstSpec = await sut.execute({
      key: "Width",
      value: "100cm",
      productId: product.id,
    });

    const secondSpec = await sut.execute({
      key: "Height",
      value: "50cm",
      productId: product.id,
    });

    expect(firstSpec.productId).toBe(product.id);
    expect(secondSpec.productId).toBe(product.id);
    expect(firstSpec.key).toBe("Width");
    expect(secondSpec.key).toBe("Height");

    const allSpecs = await productSpecificationRepository.findMany({
      productId: product.id,
    });

    expect(allSpecs).toHaveLength(2);
  });

  it("should be able to register specifications for different products", async () => {
    // Criamos dois produtos diferentes
    const product1 = await productsRepository.create({
      name: "Test Product 1",
      slug: "test-product-1",
      description: "Test description 1",
      shortDescription: "Test short 1",
      status: "DRAFT",
    });

    const product2 = await productsRepository.create({
      name: "Test Product 2",
      slug: "test-product-2",
      description: "Test description 2",
      shortDescription: "Test short 2",
      status: "DRAFT",
    });

    const firstSpec = await sut.execute({
      key: "Width",
      value: "100cm",
      productId: product1.id,
    });

    const secondSpec = await sut.execute({
      key: "Width",
      value: "200cm",
      productId: product2.id,
    });

    expect(firstSpec.productId).toBe(product1.id);
    expect(secondSpec.productId).toBe(product2.id);
    expect(firstSpec.value).toBe("100cm");
    expect(secondSpec.value).toBe("200cm");
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    const invalidData: ProductSpecificationRegisterInput = {
      key: "Width",
      value: "100cm",
      productId: "non-existing-product-id",
    };

    await expect(sut.execute(invalidData)).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should throw error when product ID is missing", async () => {
    const invalidData = {
      key: "Width",
      value: "100cm",
    } as ProductSpecificationRegisterInput;

    await expect(sut.execute(invalidData)).rejects.toThrow();
  });
});
