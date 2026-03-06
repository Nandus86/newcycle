import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { Status } from "@prisma/client";

describe("Products Update Status Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a product status flag", async () => {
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
      .patch(`/api/products/${product.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "PUBLISHED" });

    expect(response.status).toBe(200);
    expect(response.body.product.status).toBe(Status.PUBLISHED);
  });

  it("should not be able to update a product status with wrong id", async () => {
    const { token } = await authenticateUser(app);
    const wrongId = "84c850eb-bb60-409d-ab87-d99d8e94fa04";

    const response = await request(app.server)
      .patch(`/api/products/${wrongId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "DRAFT" });

    expect(response.status).toBe(404);
  });

  it("should not be able to update a product status with wrong body", async () => {
    const { token } = await authenticateUser(app);
    const productsRepository = new PrismaProductsRepository();

    const product = await productsRepository.create({
      name: "Product to Delete2",
      slug: "product-to-delete2",
      description: "Description",
      shortDescription: "Short description",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .patch(`/api/products/${product.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: 123 });

    expect(response.status).toBe(400);
  });
});
