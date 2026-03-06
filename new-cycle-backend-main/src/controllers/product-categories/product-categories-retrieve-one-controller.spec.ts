import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { env } from "@/config/env.ts";

describe("Product Categories Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a product category", async () => {
    const token = env.SERVER_TOKEN;
    const productCategoryRepository = new PrismaProductCategoriesRepository();

    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const response = await request(app.server)
      .get(`/api/product-categories/${productCategory.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.productCategory.id).toEqual(productCategory.id);
    expect(response.body.productCategory.name).toEqual(productCategory.name);
    expect(response.body.productCategory.slug).toEqual(productCategory.slug);
  });
});
