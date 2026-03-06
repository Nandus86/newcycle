import { app } from "@/app.ts";
import { env } from "@/config/env.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Product Categories Retrieve By Slug Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a product category by slug", async () => {
    const token = env.SERVER_TOKEN;
    const productCategoryRepository = new PrismaProductCategoriesRepository();

    const productCategory = await productCategoryRepository.create({
      name: "Accessories",
      slug: "accessories",
    });

    const response = await request(app.server)
      .get(`/api/product-categories/slug/${productCategory.slug}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.productCategory.id).toEqual(productCategory.id);
    expect(response.body.productCategory.name).toEqual(productCategory.name);
    expect(response.body.productCategory.slug).toEqual(productCategory.slug);
  });

  it("should return 404 when category slug does not exist", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get(`/api/product-categories/slug/unknown-category`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });
});
