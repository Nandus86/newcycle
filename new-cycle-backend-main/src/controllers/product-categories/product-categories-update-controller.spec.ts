import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

describe("Product Categories Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a product category", async () => {
    const productCategoryRepository = new PrismaProductCategoriesRepository();
    const { token } = await authenticateUser(app);

    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const response = await request(app.server)
      .put(`/api/product-categories/${productCategory.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product Category 2",
        slug: "product-category-2",
      });

    expect(response.status).toBe(200);
    expect(response.body.productCategory.name).toBe("Product Category 2");
    expect(response.body.productCategory.slug).toBe("product-category-2");
    expect(response.body.productCategory.id).toBe(productCategory.id);
    expect(response.body.productCategory.createdAt).toBeDefined();
    expect(response.body.productCategory.updatedAt).toBeDefined();
  });
});
