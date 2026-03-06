import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { env } from "@/config/env.ts";

describe("Quotes Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a quote without items", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: contact.id,
        status: "PENDING",
        notes: "Test quote notes",
      });

    expect(response.status).toBe(201);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        contactId: contact.id,
        status: "PENDING",
        notes: "Test quote notes",
      }),
    );
  });

  it("should be able to register a quote with items", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Test Category",
      slug: "test-category",
    });

    const product = await productsRepository.create({
      name: "Test Product",
      slug: "test-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: contact.id,
        status: "PENDING",
        notes: "Test quote notes",
        items: [
          {
            productId: product.id,
            quantity: 2,
          },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        contactId: contact.id,
        status: "PENDING",
        notes: "Test quote notes",
      }),
    );
  });

  it("should return 400 when contactId is invalid", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: "invalid-uuid",
        status: "PENDING",
      });

    expect(response.status).toBe(400);
  });

  it("should return 404 when contact does not exist", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: "123e4567-e89b-12d3-a456-426614174000",
        status: "PENDING",
      });

    expect(response.status).toBe(404);
  });

  it("should return 404 when product does not exist in items", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: contact.id,
        status: "PENDING",
        items: [
          {
            productId: "123e4567-e89b-12d3-a456-426614174000",
            quantity: 2,
          },
        ],
      });

    expect(response.status).toBe(404);
  });

  it("should use default values for optional fields", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .post("/api/quotes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: contact.id,
      });

    expect(response.status).toBe(201);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        contactId: contact.id,
        status: "PENDING",
        notes: null,
      }),
    );
  });
});
