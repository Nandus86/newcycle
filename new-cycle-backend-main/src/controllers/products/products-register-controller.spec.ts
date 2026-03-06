import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Products Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a product", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Test Product",
        slug: "test-product",
        description: "This is a test product description",
        shortDescription: "Test product short description",
        status: "DRAFT",
        isFeatured: false,
        metaTitle: "Test Product SEO Title",
        metaDescription: "Test product SEO description",
      });

    expect(response.status).toBe(201);
    expect(response.body.product).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: "Test Product",
        slug: "test-product",
        description: "This is a test product description",
        shortDescription: "Test product short description",
        status: "DRAFT",
        isFeatured: false,
      }),
    );
  });

  it("should be able to register a product with category", async () => {
    const { token } = await authenticateUser(app);
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const category = await categoriesRepository.create({
      name: "Test Category",
      slug: "test-category",
    });

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Category",
        slug: "product-with-category",
        description: "Product description",
        shortDescription: "Short description",
        status: "PUBLISHED",
        isFeatured: true,
        categoryId: category.id,
      });

    expect(response.status).toBe(201);
    expect(response.body.product.categoryId).toBe(category.id);
  });

  it("should be able to register a product with media", async () => {
    const { token } = await authenticateUser(app);
    const mediasRepository = new PrismaMediasRepository();

    const featuredImage = await mediasRepository.create({
      key: "media-1",
      bucket: "teste-bucket",
      url: "https://example.com/featured.jpg",
      mimeType: "image/jpeg",
      filename: "featured.jpg",
    });

    const video = await mediasRepository.create({
      key: "media-2",
      bucket: "teste-bucket",
      url: "https://example.com/video.mp4",
      mimeType: "video/mp4",
      filename: "video.mp4",
    });

    const galleryImage1 = await mediasRepository.create({
      key: "media-3",
      bucket: "teste-bucket",
      url: "https://example.com/gallery1.jpg",
      mimeType: "image/jpeg",
      filename: "gallery1.jpg",
    });

    const galleryImage2 = await mediasRepository.create({
      key: "media-4",
      bucket: "teste-bucket",
      url: "https://example.com/gallery2.jpg",
      mimeType: "image/jpeg",
      filename: "gallery2.jpg",
    });

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Media",
        slug: "product-with-media",
        description: "Product with media description",
        shortDescription: "Short description",
        featuredImageId: featuredImage.id,
        videoId: video.id,
        galleryIds: [galleryImage1.id, galleryImage2.id],
      });

    expect(response.status).toBe(201);
    expect(response.body.product.featuredImageId).toBe(featuredImage.id);
    expect(response.body.product.videoId).toBe(video.id);
  });

  it("should be able to register a product with specifications", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Specs",
        slug: "product-with-specs",
        description: "Product description",
        shortDescription: "Short description",
        specifications: [
          { key: "Weight", value: "1kg" },
          { key: "Dimensions", value: "10x10x10cm" },
          { key: "Material", value: "Aluminum" },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.product).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: "Product with Specs",
      }),
    );
  });

  it("should normalize slug when registering a product", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Special Slug",
        slug: "Product With SPECIAL Slug!!!",
        description: "Product description",
        shortDescription: "Short description",
      });

    expect(response.status).toBe(201);
    expect(response.body.product.slug).toBe("product-with-special-slug");
  });

  it("should not be able to register a product with duplicate slug", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Existing Product",
      slug: "existing-product",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "New Product",
        slug: "existing-product",
        description: "Description",
        shortDescription: "Short description",
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to register a product with invalid category", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Invalid Category",
        slug: "product-invalid-category",
        description: "Description",
        shortDescription: "Short description",
        categoryId: "00000000-0000-0000-0000-000000000000",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to register a product with invalid media", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product with Invalid Media",
        slug: "product-invalid-media",
        description: "Description",
        shortDescription: "Short description",
        featuredImageId: "00000000-0000-0000-0000-000000000000",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to register a product without required fields", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Incomplete Product",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to register a product without authentication", async () => {
    const response = await request(app.server).post("/api/products").send({
      name: "Unauthorized Product",
      slug: "unauthorized-product",
      description: "Description",
      shortDescription: "Short description",
    });

    expect(response.status).toBe(401);
  });
});
