import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { env } from "@/config/env.ts";

describe("Products Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a product", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product 2",
      slug: "product-list-2",
      description: "Description 2",
      shortDescription: "Short 2",
      status: "DRAFT",
      isFeatured: true,
    });

    const response = await request(app.server)
      .get(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.product.id).toEqual(product.id);
    expect(response.body.product.name).toEqual(product.name);
    expect(response.body.product.slug).toEqual(product.slug);
  });

  it("should return 404 when product does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app.server)
      .get(`/api/products/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;
    const invalidId = "invalid-uuid";

    const response = await request(app.server)
      .get(`/api/products/${invalidId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });
});
