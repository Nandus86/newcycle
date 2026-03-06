// tests/e2e/product-specifications-register-controller.spec.ts
import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Product Specifications Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should create a specification for a product", async () => {
    const { token } = await authenticateUser(app);
    const productsRepo = new PrismaProductsRepository();

    const product = await productsRepo.create({
      name: "Prod Register - " + Math.random().toString(36).slice(2),
      slug: "prod-register-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const createRes = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Material",
        value: "Aço",
        productId: product.id,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.productSpecification.key).toBe("Material");
    expect(createRes.body.productSpecification.value).toBe("Aço");
    expect(createRes.body.productSpecification.productId).toBe(product.id);
    expect(createRes.body.productSpecification.id).toEqual(expect.any(String));
    expect(createRes.body.productSpecification.order).toBe(0);
  });

  it("should accept a custom order value when creating", async () => {
    const { token } = await authenticateUser(app);
    const productsRepo = new PrismaProductsRepository();

    const product = await productsRepo.create({
      name: "Prod Register Order - " + Math.random().toString(36).slice(2),
      slug: "prod-register-order-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const createRes = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Material",
        value: "Aço",
        productId: product.id,
        order: 5,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.productSpecification.order).toBe(5);
  });

  it("should return 401 without token", async () => {
    const res = await request(app.server)
      .post(`/api/product-specifications`)
      .send({
        productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04",
        key: "Peso",
        value: "10kg",
      });

    expect(res.status).toBe(401);
  });

  it("should return 400 on validation error (missing fields)", async () => {
    const { token } = await authenticateUser(app);

    // Teste sem o campo 'key'
    const res1 = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04",
        value: "x",
      });
    expect(res1.status).toBe(400);

    // Teste com tipos inválidos
    const res2 = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: 123, // deve ser string
        key: 456, // deve ser string
        value: {}, // deve ser string
      });
    expect(res2.status).toBe(400);

    // Teste sem o campo 'value'
    const res3 = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04",
        key: "Color",
      });
    expect(res3.status).toBe(400);

    // Teste com UUID inválido
    const res4 = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "invalid-uuid",
        key: "Color",
        value: "Red",
      });
    expect(res4.status).toBe(400);
  });

  it("should return 404 when product does not exist", async () => {
    const { token } = await authenticateUser(app);

    const res = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04", // UUID inexistente
        key: "Cor",
        value: "Preto",
      });

    expect(res.status).toBe(404);
    expect(res.body.message).toEqual(expect.any(String));
  });

  it("should handle empty string values properly", async () => {
    const { token } = await authenticateUser(app);

    const res = await request(app.server)
      .post(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04",
        key: "", // string vazia
        value: "Value",
      });

    expect(res.status).toBe(400);
  });
});
