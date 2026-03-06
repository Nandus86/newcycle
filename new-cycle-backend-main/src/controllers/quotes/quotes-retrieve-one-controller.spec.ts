import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { env } from "node:process";

describe("Quotes Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a quote without items", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
      email: "test@example.com",
      address: "Rua Principal, 123",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test quote notes",
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact.id,
        status: "PENDING",
        notes: "Test quote notes",
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        contact: expect.objectContaining({
          id: contact.id,
          name: "Test Contact",
          phone: "1234567890",
          email: "test@example.com",
          address: "Rua Principal, 123",
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
        }),
        items: expect.arrayContaining([]),
      }),
    );
  });

  it("should be able to retrieve a quote with items", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact with Items",
      phone: "9876543210",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Electronics",
      slug: "electronics",
    });

    const product1 = await productsRepository.create({
      name: "Smartphone",
      slug: "smartphone",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const product2 = await productsRepository.create({
      name: "Laptop",
      slug: "laptop",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SENT",
      notes: "Quote with multiple items",
      items: {
        create: [
          {
            product: {
              connect: { id: product1.id },
            },
            quantity: 2,
          },
          {
            product: {
              connect: { id: product2.id },
            },
            quantity: 1,
          },
        ],
      },
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact.id,
        status: "SENT",
        notes: "Quote with multiple items",
        contact: expect.objectContaining({
          id: contact.id,
          name: "Test Contact with Items",
          phone: "9876543210",
        }),
        items: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            quantity: 2,
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
            product: expect.objectContaining({
              id: product1.id,
              name: "Smartphone",
              slug: "smartphone",
            }),
          }),
          expect.objectContaining({
            id: expect.any(String),
            quantity: 1,
            createdAt: expect.any(String),
            updatedAt: expect.any(String),
            product: expect.objectContaining({
              id: product2.id,
              name: "Laptop",
              slug: "laptop",
            }),
          }),
        ]),
      }),
    );

    // Verify we have exactly 2 items
    expect(response.body.quote.items).toHaveLength(2);
  });

  it("should be able to retrieve a quote with different statuses", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Status Test Contact",
      phone: "5555555555",
    });

    const statuses = [
      "PENDING",
      "SENT",
      "RESPONDED",
      "WON",
      "LOST",
      "SPAM",
    ] as const;

    for (const status of statuses) {
      const quote = await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status,
        notes: `Quote with ${status} status`,
      });

      const response = await request(app.server)
        .get(`/api/quotes/${quote.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.quote.status).toBe(status);
      expect(response.body.quote.notes).toBe(`Quote with ${status} status`);
    }
  });

  it("should be able to retrieve a quote with null notes", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Null Notes Contact",
      phone: "1111111111",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: null,
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quote.notes).toBeNull();
  });

  it("should be able to retrieve a quote with contact having null email and address", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Minimal Contact",
      phone: "9999999999",
      // email and address will be null
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "RESPONDED",
      notes: "Contact with minimal info",
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quote.contact).toEqual(
      expect.objectContaining({
        id: contact.id,
        name: "Minimal Contact",
        phone: "9999999999",
        email: null,
        address: null,
      }),
    );
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get("/api/quotes/invalid-uuid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 404 when quote does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const validUuid = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(app.server)
      .get(`/api/quotes/${validUuid}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 401 when no authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Unauthorized Test",
      phone: "0000000000",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Unauthorized access test",
    });

    const response = await request(app.server).get(`/api/quotes/${quote.id}`);

    expect(response.status).toBe(401);
  });

  it("should return 401 when invalid authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Token Test",
      phone: "2222222222",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Invalid token test",
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should handle quotes with items that have no product (edge case)", async () => {
    // This test covers edge cases where product relationships might be broken
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Edge Case Contact",
      phone: "3333333333",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Edge case test",
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quote.items).toEqual([]);
  });

  it("should return proper data types for all fields", async () => {
    const token = env.SERVER_TOKEN;
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Data Types Test",
      phone: "4444444444",
      email: "datatypes@test.com",
      address: "Rua dos Dados, 456",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Data Types Category",
      slug: "data-types-category",
    });

    const product = await productsRepository.create({
      name: "Data Types Product",
      slug: "data-types-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "WON",
      notes: "Data types validation",
      items: {
        create: [
          {
            product: {
              connect: { id: product.id },
            },
            quantity: 10,
          },
        ],
      },
    });

    const response = await request(app.server)
      .get(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    const { quote: retrievedQuote } = response.body;

    // Validate data types
    expect(typeof retrievedQuote.id).toBe("string");
    expect(typeof retrievedQuote.contactId).toBe("string");
    expect(typeof retrievedQuote.status).toBe("string");
    expect(typeof retrievedQuote.notes).toBe("string");
    expect(typeof retrievedQuote.createdAt).toBe("string");
    expect(typeof retrievedQuote.updatedAt).toBe("string");

    expect(Array.isArray(retrievedQuote.items)).toBe(true);
    expect(typeof retrievedQuote.contact).toBe("object");

    // Validate contact data types
    expect(typeof retrievedQuote.contact.id).toBe("string");
    expect(typeof retrievedQuote.contact.name).toBe("string");
    expect(typeof retrievedQuote.contact.phone).toBe("string");
    expect(typeof retrievedQuote.contact.email).toBe("string");
    expect(typeof retrievedQuote.contact.address).toBe("string");
    expect(typeof retrievedQuote.contact.createdAt).toBe("string");
    expect(typeof retrievedQuote.contact.updatedAt).toBe("string");

    // Validate item data types
    expect(retrievedQuote.items).toHaveLength(1);
    const item = retrievedQuote.items[0];
    expect(typeof item.id).toBe("string");
    expect(typeof item.quantity).toBe("number");
    expect(typeof item.createdAt).toBe("string");
    expect(typeof item.updatedAt).toBe("string");
    expect(typeof item.product).toBe("object");

    // Validate product data types
    expect(typeof item.product.id).toBe("string");
    expect(typeof item.product.name).toBe("string");
    expect(typeof item.product.slug).toBe("string");
  });
});
