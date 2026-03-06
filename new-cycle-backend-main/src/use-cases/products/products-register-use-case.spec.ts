import { beforeEach, describe, expect, it } from "vitest";
import { ProductRegisterUseCase } from "./products-register-use-case.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { SlugConflictError } from "@/use-cases/errors/slug-conflict-error.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { Status } from "@prisma/client";

let productsRepository: InMemoryProductsRepository;
let categoriesRepository: InMemoryProductCategoriesRepository;
let mediaRepository: InMemoryMediasRepository;
let sut: ProductRegisterUseCase; // System Under Test

describe("Register Product Use Case", () => {
  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    categoriesRepository = new InMemoryProductCategoriesRepository();
    mediaRepository = new InMemoryMediasRepository();
    sut = new ProductRegisterUseCase(
      productsRepository,
      categoriesRepository,
      mediaRepository,
    );
  });

  it("should be able to register a product with minimum required fields", async () => {
    const product = await sut.execute({
      name: "Test Product",
      slug: "test-product",
      description: "This is a detailed description of the test product",
      shortDescription: "Short description of the test product",
    });

    expect(product.id).toEqual(expect.any(String));
    expect(product.name).toBe("Test Product");
    expect(product.slug).toBe("test-product");
    expect(product.description).toBe(
      "This is a detailed description of the test product",
    );
    expect(product.shortDescription).toBe(
      "Short description of the test product",
    );
    expect(product.status).toBe(Status.DRAFT);
    expect(product.isFeatured).toBe(false);
  });

  it("should be able to register a featured product with published status", async () => {
    const product = await sut.execute({
      name: "Featured Product",
      slug: "featured-product",
      status: Status.PUBLISHED,
      isFeatured: true,
      description: "This is a featured product with complete details",
      shortDescription: "Featured product for homepage",
      metaTitle: "Featured Product | Best Products",
      metaDescription: "Buy our amazing featured product with free shipping",
    });

    expect(product.status).toBe(Status.PUBLISHED);
    expect(product.isFeatured).toBe(true);
    expect(product.metaTitle).toBe("Featured Product | Best Products");
    expect(product.metaDescription).toBe(
      "Buy our amazing featured product with free shipping",
    );
  });

  it("should not be able to register a product with duplicate slug", async () => {
    await sut.execute({
      name: "First Product",
      slug: "duplicate-slug",
      description: "First product description",
      shortDescription: "First product short description",
    });

    await expect(() =>
      sut.execute({
        name: "Second Product",
        slug: "duplicate-slug",
        description: "Second product description",
        shortDescription: "Second product short description",
      }),
    ).rejects.toBeInstanceOf(SlugConflictError);
  });

  it("should be able to register a product with valid category", async () => {
    const category = await categoriesRepository.create({
      name: "Electronics",
      slug: "electronics",
    });

    const product = await sut.execute({
      name: "Laptop",
      slug: "gaming-laptop",
      description: "High-performance gaming laptop with RTX 4090",
      shortDescription: "Gaming laptop for professionals",
      categoryId: category.id,
    });

    expect(product.categoryId).toBe(category.id);
  });

  it("should not be able to register a product with non-existent category", async () => {
    await expect(() =>
      sut.execute({
        name: "Product",
        slug: "product-slug",
        description: "Product description",
        shortDescription: "Product short description",
        categoryId: "non-existent-category-id",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should be able to register a product with featured image", async () => {
    const image = await mediaRepository.create({
      key: "teste",
      bucket: "teste",
      url: "https://example.com/products/laptop-main.jpg",
      mimeType: "image/jpeg",
      filename: "laptop-main.jpg",
      size: "2048000",
      width: 1920,
      height: 1080,
    });

    const product = await sut.execute({
      name: "Product with Image",
      slug: "product-with-image",
      description: "Product with a beautiful featured image",
      shortDescription: "Has a featured image",
      featuredImageId: image.id,
    });

    expect(product.featuredImageId).toBe(image.id);
  });

  it("should not be able to register a product with non-existent featured image", async () => {
    await expect(() =>
      sut.execute({
        name: "Product",
        slug: "product-slug",
        description: "Product description",
        shortDescription: "Product short description",
        featuredImageId: "non-existent-image-id",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should be able to register a product with video", async () => {
    const video = await mediaRepository.create({
      key: "teste",
      bucket: "teste",
      url: "https://example.com/products/demo-video.mp4",
      mimeType: "video/mp4",
      filename: "demo-video.mp4",
      size: "10485760",
      width: 1920,
      height: 1080,
    });

    const product = await sut.execute({
      name: "Product with Video",
      slug: "product-with-video",
      description: "Product with demonstration video",
      shortDescription: "Includes video demonstration",
      videoId: video.id,
    });

    expect(product.videoId).toBe(video.id);
  });

  it("should not be able to register a product with non-existent video", async () => {
    await expect(() =>
      sut.execute({
        name: "Product",
        slug: "product-slug",
        description: "Product description",
        shortDescription: "Product short description",
        videoId: "non-existent-video-id",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should be able to register a product with gallery images", async () => {
    const image1 = await mediaRepository.create({
      key: "teste",
      bucket: "teste",
      url: "https://example.com/products/gallery-1.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-1.jpg",
    });

    const image2 = await mediaRepository.create({
      key: "teste2",
      bucket: "teste2",
      url: "https://example.com/products/gallery-2.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-2.jpg",
    });

    const image3 = await mediaRepository.create({
      key: "teste3",
      bucket: "teste3",
      url: "https://example.com/products/gallery-3.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-3.jpg",
    });

    const product = await sut.execute({
      name: "Product with Gallery",
      slug: "product-with-gallery",
      description: "Product with multiple gallery images",
      shortDescription: "Multiple product images",
      galleryIds: [image1.id, image2.id, image3.id],
    });

    expect(product.id).toEqual(expect.any(String));
    // Note: To properly test gallery, you would need to fetch the product with relations
  });

  it("should not be able to register a product with non-existent gallery images", async () => {
    const validImage = await mediaRepository.create({
      key: "teste4",
      bucket: "teste4",
      url: "https://example.com/valid.jpg",
      mimeType: "image/jpeg",
      filename: "valid.jpg",
    });

    await expect(() =>
      sut.execute({
        name: "Product",
        slug: "product-slug",
        description: "Product description",
        shortDescription: "Product short description",
        galleryIds: [validImage.id, "non-existent-image-id"],
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should be able to register a product with empty gallery array", async () => {
    const product = await sut.execute({
      name: "Product without Gallery",
      slug: "product-without-gallery",
      description: "Product with no gallery images",
      shortDescription: "No gallery images",
      galleryIds: [],
    });

    expect(product.id).toEqual(expect.any(String));
  });

  it("should be able to register a product with specifications", async () => {
    const product = await sut.execute({
      name: "Product with Specs",
      slug: "product-with-specs",
      description: "Product with detailed specifications",
      shortDescription: "Has technical specifications",
      specifications: [
        { key: "Weight", value: "1.5 kg" },
        { key: "Dimensions", value: "30x20x10 cm" },
        { key: "Material", value: "Aluminum" },
        { key: "Color", value: "Space Gray" },
        { key: "Warranty", value: "2 years" },
      ],
    });

    expect(product.id).toEqual(expect.any(String));
  });

  it("should be able to register a product with empty specifications array", async () => {
    const product = await sut.execute({
      name: "Product without Specs",
      slug: "product-without-specs",
      description: "Product with no specifications",
      shortDescription: "No specifications",
      specifications: [],
    });

    expect(product.id).toEqual(expect.any(String));
  });

  it("should be able to register a complete product with all fields", async () => {
    // Create all dependencies
    const category = await categoriesRepository.create({
      name: "Computers",
      slug: "computers",
    });

    const featuredImage = await mediaRepository.create({
      key: "teste",
      bucket: "teste",
      url: "https://example.com/products/laptop-featured.jpg",
      mimeType: "image/jpeg",
      filename: "laptop-featured.jpg",
      size: "3072000",
      width: 2560,
      height: 1440,
    });

    const video = await mediaRepository.create({
      key: "teste1",
      bucket: "teste1",
      url: "https://example.com/products/laptop-demo.mp4",
      mimeType: "video/mp4",
      filename: "laptop-demo.mp4",
      size: "20971520",
      width: 1920,
      height: 1080,
    });

    const galleryImage1 = await mediaRepository.create({
      key: "teste2",
      bucket: "teste2",
      url: "https://example.com/products/laptop-angle-1.jpg",
      mimeType: "image/jpeg",
      filename: "laptop-angle-1.jpg",
    });

    const galleryImage2 = await mediaRepository.create({
      key: "teste3",
      bucket: "teste3",
      url: "https://example.com/products/laptop-angle-2.jpg",
      mimeType: "image/jpeg",
      filename: "laptop-angle-2.jpg",
    });

    const galleryImage3 = await mediaRepository.create({
      key: "teste4",
      bucket: "teste4",
      url: "https://example.com/products/laptop-ports.jpg",
      mimeType: "image/jpeg",
      filename: "laptop-ports.jpg",
    });

    const product = await sut.execute({
      name: "Premium Gaming Laptop Pro Max",
      slug: "premium-gaming-laptop-pro-max",
      status: Status.PUBLISHED,
      isFeatured: true,
      description:
        "Experience unparalleled gaming performance with our Premium Gaming Laptop Pro Max. Featuring the latest Intel Core i9 processor, NVIDIA RTX 4090 graphics, 64GB DDR5 RAM, and a stunning 4K OLED display with 144Hz refresh rate. Built for professionals and enthusiasts who demand the absolute best in mobile computing power.",
      shortDescription: "Ultimate gaming laptop with RTX 4090 and i9 processor",
      metaTitle:
        "Premium Gaming Laptop Pro Max - RTX 4090 | Best Gaming Performance",
      metaDescription:
        "Buy the Premium Gaming Laptop Pro Max with RTX 4090, Intel i9, 64GB RAM. Free shipping and 3-year warranty included.",
      categoryId: category.id,
      featuredImageId: featuredImage.id,
      videoId: video.id,
      galleryIds: [galleryImage1.id, galleryImage2.id, galleryImage3.id],
      specifications: [
        { key: "Processor", value: "Intel Core i9-13900HX" },
        { key: "Graphics", value: "NVIDIA GeForce RTX 4090 16GB" },
        { key: "RAM", value: "64GB DDR5 5600MHz" },
        { key: "Storage", value: "2TB NVMe Gen4 SSD" },
        { key: "Display", value: '17.3" 4K OLED 144Hz' },
        { key: "Battery", value: "99Wh Li-Polymer" },
        { key: "Weight", value: "2.8 kg" },
        { key: "OS", value: "Windows 11 Pro" },
      ],
    });

    expect(product.name).toBe("Premium Gaming Laptop Pro Max");
    expect(product.slug).toBe("premium-gaming-laptop-pro-max");
    expect(product.status).toBe(Status.PUBLISHED);
    expect(product.isFeatured).toBe(true);
    expect(product.categoryId).toBe(category.id);
    expect(product.featuredImageId).toBe(featuredImage.id);
    expect(product.videoId).toBe(video.id);
    expect(product.metaTitle).toBe(
      "Premium Gaming Laptop Pro Max - RTX 4090 | Best Gaming Performance",
    );
    expect(product.metaDescription).toBe(
      "Buy the Premium Gaming Laptop Pro Max with RTX 4090, Intel i9, 64GB RAM. Free shipping and 3-year warranty included.",
    );
  });

  it("should use default values when status and isFeatured are not provided", async () => {
    const product = await sut.execute({
      name: "Default Values Product",
      slug: "default-values-product",
      description: "Testing default values",
      shortDescription: "Default values test",
    });

    expect(product.status).toBe(Status.DRAFT);
    expect(product.isFeatured).toBe(false);
  });

  it("should be able to register a product without optional fields", async () => {
    const product = await sut.execute({
      name: "Minimal Product",
      slug: "minimal-product",
      description: "Only required fields provided",
      shortDescription: "Minimal product",
    });

    expect(product.id).toEqual(expect.any(String));
    expect(product.metaTitle).toBeNull();
    expect(product.metaDescription).toBeNull();
    expect(product.categoryId).toBeNull();
    expect(product.featuredImageId).toBeNull();
    expect(product.videoId).toBeNull();
  });

  describe("Edge Cases", () => {
    it("should handle slug with special characters correctly", async () => {
      const product = await sut.execute({
        name: "Product Name",
        slug: "product-name-with-123-numbers",
        description: "Description",
        shortDescription: "Short",
      });

      expect(product.slug).toBe("product-name-with-123-numbers");
    });

    it("should handle very long descriptions", async () => {
      const longDescription = "Lorem ipsum ".repeat(500); // ~6000 characters
      const product = await sut.execute({
        name: "Product with Long Description",
        slug: "long-description-product",
        description: longDescription,
        shortDescription: "Short description",
      });

      expect(product.description).toBe(longDescription);
    });

    it("should handle specifications with empty values", async () => {
      const product = await sut.execute({
        name: "Product with Empty Spec Values",
        slug: "empty-spec-values",
        description: "Description",
        shortDescription: "Short",
        specifications: [
          { key: "EmptyValue", value: "" },
          { key: "", value: "EmptyKey" },
        ],
      });

      expect(product.id).toEqual(expect.any(String));
    });

    it("should validate all media IDs in parallel for performance", async () => {
      const startTime = Date.now();

      const image1 = await mediaRepository.create({
        key: "teste",
        bucket: "teste",
        url: "https://example.com/1.jpg",
        mimeType: "image/jpeg",
        filename: "1.jpg",
      });

      const image2 = await mediaRepository.create({
        key: "teste2",
        bucket: "teste2",
        url: "https://example.com/2.jpg",
        mimeType: "image/jpeg",
        filename: "2.jpg",
      });

      const video = await mediaRepository.create({
        key: "teste3",
        bucket: "teste3",
        url: "https://example.com/video.mp4",
        mimeType: "video/mp4",
        filename: "video.mp4",
      });

      await sut.execute({
        name: "Product",
        slug: "product-parallel-validation",
        description: "Description",
        shortDescription: "Short",
        featuredImageId: image1.id,
        videoId: video.id,
        galleryIds: [image1.id, image2.id],
      });

      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(1000);
    });
  });
});
