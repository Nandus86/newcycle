import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Products Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Original Product",
      slug: "original-product",
      description: "Original description",
      shortDescription: "Original short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated Product",
        description: "Updated description",
        status: "PUBLISHED",
        isFeatured: true,
      });

    expect(response.status).toBe(200);
    expect(response.body.product).toEqual(
      expect.objectContaining({
        id: product.id,
        name: "Updated Product",
        description: "Updated description",
        status: "PUBLISHED",
        isFeatured: true,
        slug: "original-product", // slug não foi alterado
        shortDescription: "Original short description", // não foi alterado
      }),
    );
  });

  it("should be able to update only the slug", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product Name",
      slug: "old-slug",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        slug: "NEW Slug With Spaces!!!",
      });

    expect(response.status).toBe(200);
    expect(response.body.product.slug).toBe("new-slug-with-spaces");
  });

  it("should be able to add a category to a product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const product = await productsRepository.create({
      name: "Product without Category",
      slug: "product-no-category",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const category = await categoriesRepository.create({
      name: "New Category",
      slug: "new-category",
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        categoryId: category.id,
      });

    expect(response.status).toBe(200);
    expect(response.body.product.categoryId).toBe(category.id);
  });

  it("should be able to remove a category from a product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const category = await categoriesRepository.create({
      name: "Category to Remove",
      slug: "category-to-remove",
    });

    const product = await productsRepository.create({
      name: "Product with Category",
      slug: "product-with-category",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      category: {
        connect: { id: category.id },
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        categoryId: null,
      });

    expect(response.status).toBe(200);
    expect(response.body.product.categoryId).toBeNull();
  });

  it("should be able to update product media", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const mediasRepository = new PrismaMediasRepository();

    const oldImage = await mediasRepository.create({
      bucket: "test-bucket",
      key: "old-image-key",
      url: "https://example.com/old-image.jpg",
      mimeType: "image/jpeg",
      filename: "old-image.jpg",
    });

    const newImage = await mediasRepository.create({
      bucket: "test-bucket",
      key: "new-image-key",
      url: "https://example.com/new-image.jpg",
      mimeType: "image/jpeg",
      filename: "new-image.jpg",
    });

    const newVideo = await mediasRepository.create({
      bucket: "test-bucket",
      key: "new-video-key",
      url: "https://example.com/new-video.mp4",
      mimeType: "video/mp4",
      filename: "new-video.mp4",
    });

    const product = await productsRepository.create({
      name: "Product with Media",
      slug: "product-with-media",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      featuredImage: {
        connect: { id: oldImage.id },
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        featuredImageId: newImage.id,
        videoId: newVideo.id,
      });

    expect(response.status).toBe(200);
    expect(response.body.product.featuredImageId).toBe(newImage.id);
    expect(response.body.product.videoId).toBe(newVideo.id);
  });

  it("should be able to update product gallery", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const mediasRepository = new PrismaMediasRepository();

    const image1 = await mediasRepository.create({
      key: "media-1",
      bucket: "teste-bucket",
      url: "https://example.com/gallery-image1.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-image1.jpg",
    });

    const image2 = await mediasRepository.create({
      key: "media-2",
      bucket: "teste-bucket",
      url: "https://example.com/gallery-image2.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-image2.jpg",
    });

    const image3 = await mediasRepository.create({
      key: "media-3",
      bucket: "teste-bucket",
      url: "https://example.com/gallery-image3.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-image3.jpg",
    });

    const product = await productsRepository.create({
      name: "Product with Gallery",
      slug: "product-with-gallery",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      gallery: {
        connect: [{ id: image1.id }, { id: image2.id }],
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        galleryIds: [image2.id, image3.id],
      });

    expect(response.status).toBe(200);
  });

  it("should be able to clear product gallery", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const mediasRepository = new PrismaMediasRepository();

    const image = await mediasRepository.create({
      key: "media-1123",
      bucket: "teste-bucket",
      url: "https://example.com/gallery-clear-image.jpg",
      mimeType: "image/jpeg",
      filename: "gallery-clear-image.jpg",
    });

    const product = await productsRepository.create({
      name: "Product with Gallery to Clear",
      slug: "product-gallery-clear",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      gallery: {
        connect: [{ id: image.id }],
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        galleryIds: [],
      });

    expect(response.status).toBe(200);
  });

  it("should be able to update product specifications", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product with Specs",
      slug: "product-with-specs",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      specifications: {
        create: [
          { key: "Weight", value: "1kg" },
          { key: "Color", value: "Blue" },
        ],
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        specifications: [
          { key: "Weight", value: "2kg" },
          { key: "Dimensions", value: "10x20x30cm" },
          { key: "Material", value: "Steel" },
        ],
      });

    expect(response.status).toBe(200);
  });

  it("should be able to clear product specifications", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product with Specs to Clear",
      slug: "product-specs-clear",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      specifications: {
        create: [
          { key: "Weight", value: "1kg" },
          { key: "Color", value: "Blue" },
        ],
      },
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        specifications: [],
      });

    expect(response.status).toBe(200);
  });

  it("should be able to update meta fields", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product with Meta",
      slug: "product-with-meta",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      metaTitle: "Old Meta Title",
      metaDescription: "Old Meta Description",
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        metaTitle: "New SEO Title",
        metaDescription: "New SEO Description",
      });

    expect(response.status).toBe(200);
    expect(response.body.product).toEqual(
      expect.objectContaining({
        metaTitle: "New SEO Title",
        metaDescription: "New SEO Description",
      }),
    );
  });

  it("should be able to clear meta fields", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product to Clear Meta",
      slug: "product-clear-meta",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      metaTitle: "Meta Title to Clear",
      metaDescription: "Meta Description to Clear",
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        metaTitle: null,
        metaDescription: null,
      });

    expect(response.status).toBe(200);
    expect(response.body.product).toEqual(
      expect.objectContaining({
        metaTitle: null,
        metaDescription: null,
      }),
    );
  });

  it("should not be able to update a product with duplicate slug", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Existing Product",
      slug: "existing-slug",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const product = await productsRepository.create({
      name: "Product to Update",
      slug: "product-to-update",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        slug: "existing-slug",
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a non-existent product", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .put("/api/products/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated Name",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product with invalid category", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        categoryId: "00000000-0000-0000-0000-000000000000",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product with invalid media", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product-invalid-media",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        featuredImageId: "00000000-0000-0000-0000-000000000000",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product with invalid gallery images", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product-invalid-gallery",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        galleryIds: ["invalid-uuid-format"], // UUID inválido para causar erro de validação
      });

    expect(response.status).toBe(400); // Erro de validação do Zod
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product with non-existent gallery images", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product-nonexistent-gallery",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        galleryIds: [
          "f90e96ab-21a2-47cf-9a0c-5c531543c639",
          "4cf009bc-e352-4d08-a923-47f1653ea787",
        ],
      });

    expect(response.status).toBe(404); // Imagens não encontradas
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product with invalid data", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product-invalid-data-test",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "", // campo vazio
        status: "INVALID_STATUS", // status inválido
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to update a product without authentication", async () => {
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product",
      slug: "product-no-auth",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .put(`/api/products/${product.id}`)
      .send({
        name: "Updated Name",
      });

    expect(response.status).toBe(401);
  });
});
