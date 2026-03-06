import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Products Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product to Delete",
      slug: "product-to-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify product was deleted
    const deletedProduct = await productsRepository.findById(product.id);
    expect(deletedProduct).toBeNull();
  });

  it("should be able to delete a product with category", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const category = await categoriesRepository.create({
      name: "Category for Delete",
      slug: "category-for-delete",
    });

    const product = await productsRepository.create({
      name: "Product with Category to Delete",
      slug: "product-with-category-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      category: {
        connect: { id: category.id },
      },
    });

    const response = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify product was deleted
    const deletedProduct = await productsRepository.findById(product.id);
    expect(deletedProduct).toBeNull();

    // Verify category still exists
    const existingCategory = await categoriesRepository.findById(category.id);
    expect(existingCategory).not.toBeNull();
  });

  it("should be able to delete a product with media", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();
    const mediasRepository = new PrismaMediasRepository();

    const featuredImage = await mediasRepository.create({
      bucket: "test-bucket",
      key: "delete-featured-image-key",
      url: "https://example.com/delete-featured.jpg",
      mimeType: "image/jpeg",
      filename: "delete-featured.jpg",
    });

    const video = await mediasRepository.create({
      bucket: "test-bucket",
      key: "delete-video-key",
      url: "https://example.com/delete-video.mp4",
      mimeType: "video/mp4",
      filename: "delete-video.mp4",
    });

    const galleryImage = await mediasRepository.create({
      bucket: "test-bucket",
      key: "delete-gallery-image-key",
      url: "https://example.com/delete-gallery.jpg",
      mimeType: "image/jpeg",
      filename: "delete-gallery.jpg",
    });

    const product = await productsRepository.create({
      name: "Product with Media to Delete",
      slug: "product-with-media-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      featuredImage: {
        connect: { id: featuredImage.id },
      },
      video: {
        connect: { id: video.id },
      },
      gallery: {
        connect: [{ id: galleryImage.id }],
      },
    });

    const response = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify product was deleted
    const deletedProduct = await productsRepository.findById(product.id);
    expect(deletedProduct).toBeNull();

    // Verify media still exists (should not be deleted with product)
    const existingFeaturedImage = await mediasRepository.findById(
      featuredImage.id,
    );
    expect(existingFeaturedImage).not.toBeNull();

    const existingVideo = await mediasRepository.findById(video.id);
    expect(existingVideo).not.toBeNull();

    const existingGalleryImage = await mediasRepository.findById(
      galleryImage.id,
    );
    expect(existingGalleryImage).not.toBeNull();
  });

  it("should be able to delete a product with specifications", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product with Specs to Delete",
      slug: "product-with-specs-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
      specifications: {
        create: [
          { key: "Weight", value: "1kg" },
          { key: "Color", value: "Blue" },
          { key: "Size", value: "Large" },
        ],
      },
    });

    const response = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify product was deleted (specifications should be cascade deleted)
    const deletedProduct = await productsRepository.findById(product.id);
    expect(deletedProduct).toBeNull();
  });

  it("should not be able to delete a non-existent product", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete("/api/products/00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to delete a product with invalid id format", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete("/api/products/invalid-uuid-format")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should not be able to delete a product without authentication", async () => {
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product No Auth Delete",
      slug: "product-no-auth-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server).delete(
      `/api/products/${product.id}`,
    );

    expect(response.status).toBe(401);
  });

  it("should handle multiple delete requests for the same product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product Multiple Delete",
      slug: "product-multiple-delete",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    // First delete - should succeed
    const firstResponse = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(firstResponse.status).toBe(204);

    // Second delete - should return 404
    const secondResponse = await request(app.server)
      .delete(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(secondResponse.status).toBe(404);
    expect(secondResponse.body.message).toEqual(expect.any(String));
  });
});
