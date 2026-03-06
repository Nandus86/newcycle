import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { env } from "@/config/env.ts";

describe("Product Categories List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list product categories", async () => {
    const token = env.SERVER_TOKEN;
    const productCategoryRepository = new PrismaProductCategoriesRepository();

    await productCategoryRepository.create({
      name: "Product Category 1",
      slug: "product-category-1",
    });

    await productCategoryRepository.create({
      name: "Product Category 2",
      slug: "product-category-2",
    });

    const response = await request(app.server)
      .get("/api/product-categories")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.productCategories).toHaveLength(2);
    expect(response.body.productCategories).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Product Category 1" }),
        expect.objectContaining({ name: "Product Category 2" }),
      ]),
    );
  });
});
