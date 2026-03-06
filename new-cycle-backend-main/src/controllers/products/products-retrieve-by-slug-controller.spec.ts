import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { env } from "@/config/env.ts";

describe("Products Retrieve By Slug Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a product by slug", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product By Slug Test",
      slug: "product-by-slug-test",
      description: "Description for slug test",
      shortDescription: "Short description",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get(`/api/products/slug/${product.slug}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.product.id).toEqual(product.id);
    expect(response.body.product.name).toEqual(product.name);
    expect(response.body.product.slug).toEqual(product.slug);
    expect(response.body.product.description).toEqual(product.description);
  });

  it("should return 404 when product slug does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentSlug = "non-existent-product-slug";

    const response = await request(app.server)
      .get(`/api/products/slug/${nonExistentSlug}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });
});
