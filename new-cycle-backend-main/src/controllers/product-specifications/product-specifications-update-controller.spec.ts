// tests/e2e/product-specifications-update-controller.spec.ts
import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Product Specifications Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a product specification", async () => {
    const { token } = await authenticateUser(app);
    const productsRepo = new PrismaProductsRepository();
    const productSpecificationsRepo =
      new PrismaProductSpecificationRepository();

    // Criar um produto primeiro
    const product = await productsRepo.create({
      name: "Update Test Product - " + Math.random().toString(36).slice(2),
      slug: "update-test-product-" + Math.random().toString(36).slice(2),
      description: "Test description",
      shortDescription: "Test short",
      status: "DRAFT",
    });

    // Criar uma especificação para o produto
    const productSpecification = await productSpecificationsRepo.create({
      key: "Cor",
      value: "Azul",
      product: {
        connect: { id: product.id },
      },
    });

    const response = await request(app.server)
      .put(`/api/product-specifications/${productSpecification.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Cor",
        value: "Vermelho",
      });

    expect(response.status).toBe(200);
    expect(response.body.productSpecification.id).toEqual(
      productSpecification.id,
    );
    expect(response.body.productSpecification.key).toEqual("Cor");
    expect(response.body.productSpecification.value).toEqual("Vermelho");
    expect(response.body.productSpecification.productId).toEqual(product.id);
    expect(response.body.productSpecification.createdAt).toEqual(
      expect.any(String),
    );
    expect(response.body.productSpecification.updatedAt).toEqual(
      expect.any(String),
    );

    // Verificar se foi realmente atualizado no banco
    const updatedSpec = await productSpecificationsRepo.findById(
      productSpecification.id,
    );
    expect(updatedSpec?.value).toBe("Vermelho");
  });

  it("should allow updating only the order field", async () => {
    const { token } = await authenticateUser(app);
    const productsRepo = new PrismaProductsRepository();
    const productSpecificationsRepo =
      new PrismaProductSpecificationRepository();

    const product = await productsRepo.create({
      name: "Reorder Product - " + Math.random().toString(36).slice(2),
      slug: "reorder-product-" + Math.random().toString(36).slice(2),
      description: "Test description",
      shortDescription: "Test short",
      status: "DRAFT",
    });

    const productSpecification = await productSpecificationsRepo.create({
      key: "Tamanho",
      value: "M",
      order: 1,
      product: {
        connect: { id: product.id },
      },
    });

    const response = await request(app.server)
      .put(`/api/product-specifications/${productSpecification.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        order: 4,
      });

    expect(response.status).toBe(200);
    expect(response.body.productSpecification.order).toBe(4);

    const updatedSpec = await productSpecificationsRepo.findById(
      productSpecification.id,
    );
    expect(updatedSpec?.order).toBe(4);
  });

  it("should return 401 without token", async () => {
    const response = await request(app.server)
      .put(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .send({
        key: "Peso",
        value: "15kg",
      });

    expect(response.status).toBe(401);
  });

  it("should return 400 on validation error (missing fields)", async () => {
    const { token } = await authenticateUser(app);

    // Teste com tipos inválidos
    const resInvalidTypes = await request(app.server)
      .put(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: 123, // deve ser string
        value: {}, // deve ser string
      });
    expect(resInvalidTypes.status).toBe(400);
  });

  it("should return 400 with invalid ID format", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .put(`/api/product-specifications/invalid-id`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Peso",
        value: "10kg",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should return 404 when product specification does not exist", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .put(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Material",
        value: "Plástico",
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it("should handle empty string values properly", async () => {
    const { token } = await authenticateUser(app);

    const res1 = await request(app.server)
      .put(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "", // string vazia
        value: "Value",
      });

    expect(res1.status).toBe(400);

    const res2 = await request(app.server)
      .put(`/api/product-specifications/84c850eb-bb60-409d-ab87-d99d8e94fa04`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        key: "Key",
        value: "", // string vazia
      });

    expect(res2.status).toBe(400);
  });
});
