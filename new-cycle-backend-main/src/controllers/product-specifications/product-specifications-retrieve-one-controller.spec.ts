// tests/e2e/product-specifications-retrieve-one-controller.spec.ts
import { app } from "@/app.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { env } from "@/config/env.ts";

describe("Product Specifications Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a product specification", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepo = new PrismaProductsRepository();
    const productSpecificationsRepo =
      new PrismaProductSpecificationRepository();

    // Criar um produto primeiro
    const product = await productsRepo.create({
      name: "Test Product - " + Math.random().toString(36).slice(2),
      slug: "test-product-" + Math.random().toString(36).slice(2),
      description: "Test description",
      shortDescription: "Test short",
      status: "DRAFT",
    });

    // Criar uma especificação para o produto
    const productSpecification = await productSpecificationsRepo.create({
      key: "Material",
      value: "Aço Inoxidável",
      product: {
        connect: { id: product.id },
      },
    });

    const response = await request(app.server)
      .get(`/api/product-specifications/${productSpecification.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.productSpecification.id).toEqual(
      productSpecification.id,
    );
    expect(response.body.productSpecification.key).toEqual("Material");
    expect(response.body.productSpecification.value).toEqual("Aço Inoxidável");
    expect(response.body.productSpecification.productId).toEqual(product.id);
    expect(response.body.productSpecification.createdAt).toEqual(
      expect.any(String),
    );
    expect(response.body.productSpecification.updatedAt).toEqual(
      expect.any(String),
    );
  });

  it("should return 400 with invalid UUID", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get(`/api/product-specifications/invalid-uuid`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should return 404 when product specification does not exist", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });
});
