import { app } from "@/app.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Product Categories Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a product category", async () => {
    const { token } = await authenticateUser(app);
    const productCategoryRepository = new PrismaProductCategoriesRepository();

    const productCategory = await productCategoryRepository.create({
      name: "Product Category",
      slug: "product-category",
    });

    const response = await request(app.server)
      .delete(`/api/product-categories/${productCategory.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
  });
});
