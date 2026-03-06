import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

describe("Quotes Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update only the status of a quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Test Contact",
      phone: "1234567890",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Original notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "SENT",
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        status: "SENT",
        notes: "Original notes", // Should remain unchanged
        contactId: contact.id, // Should remain unchanged
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      }),
    );
  });

  it("should be able to update only the notes of a quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Notes Test Contact",
      phone: "2222222222",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Original notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        notes: "Updated notes only",
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        status: "PENDING", // Should remain unchanged
        notes: "Updated notes only",
        contactId: contact.id, // Should remain unchanged
      }),
    );
  });

  it("should be able to update multiple fields at once", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Multiple Fields Contact",
      phone: "3333333333",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Original notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "RESPONDED",
        notes: "Multiple fields updated",
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        status: "RESPONDED",
        notes: "Multiple fields updated",
        contactId: contact.id,
      }),
    );
  });

  it("should be able to update the contact of a quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact1 = await contactsRepository.create({
      name: "Original Contact",
      phone: "4444444444",
    });

    const contact2 = await contactsRepository.create({
      name: "New Contact",
      phone: "5555555555",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "PENDING",
      notes: "Contact update test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: contact2.id,
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact2.id,
        status: "PENDING", // Should remain unchanged
        notes: "Contact update test", // Should remain unchanged
      }),
    );
  });

  it("should be able to update quote with new items", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Items Update Contact",
      phone: "6666666666",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Update Category",
      slug: "update-category",
    });

    const product1 = await productsRepository.create({
      name: "Original Product",
      slug: "original-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const product2 = await productsRepository.create({
      name: "New Product",
      slug: "new-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Items update test",
      items: {
        create: [
          {
            product: {
              connect: { id: product1.id },
            },
            quantity: 2,
          },
        ],
      },
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [
          {
            productId: product2.id,
            quantity: 5,
          },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact.id,
        status: "PENDING",
        notes: "Items update test",
      }),
    );
  });

  it("should be able to update quote with multiple new items", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Multiple Items Contact",
      phone: "7777777777",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Multiple Items Category",
      slug: "multiple-items-category",
    });

    const product1 = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const product2 = await productsRepository.create({
      name: "Product 2",
      slug: "product-2",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const product3 = await productsRepository.create({
      name: "Product 3",
      slug: "product-3",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Multiple items test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [
          {
            productId: product1.id,
            quantity: 2,
          },
          {
            productId: product2.id,
            quantity: 3,
          },
          {
            productId: product3.id,
            quantity: 1,
          },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact.id,
        status: "PENDING",
        notes: "Multiple items test",
      }),
    );
  });

  it("should be able to clear all items from a quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Clear Items Contact",
      phone: "8888888888",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Clear Items Category",
      slug: "clear-items-category",
    });

    const product = await productsRepository.create({
      name: "To Be Removed Product",
      slug: "to-be-removed-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Clear items test",
      items: {
        create: [
          {
            product: {
              connect: { id: product.id },
            },
            quantity: 5,
          },
        ],
      },
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [],
      });

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        contactId: contact.id,
        status: "PENDING",
        notes: "Clear items test",
      }),
    );
  });

  it("should be able to update all possible statuses", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Status Test Contact",
      phone: "1010101010",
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
        status: "PENDING",
        notes: `Testing ${status} status`,
      });

      const response = await request(app.server)
        .put(`/api/quotes/${quote.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          status,
        });

      expect(response.status).toBe(200);
      expect(response.body.quote.status).toBe(status);
      expect(response.body.quote.notes).toBe(`Testing ${status} status`);
    }
  });

  it("should return 400 when quote id is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .put("/api/quotes/invalid-uuid")
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "SENT",
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when contactId is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Contact ID Test",
      phone: "1111111111",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: "invalid-uuid",
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when status is invalid", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Status Test",
      phone: "1212121212",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "INVALID_STATUS",
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when productId in items is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Product ID Test",
      phone: "1313131313",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [
          {
            productId: "invalid-uuid",
            quantity: 2,
          },
        ],
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when quantity in items is not a positive integer", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Quantity Test",
      phone: "1414141414",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Quantity Test Category",
      slug: "quantity-test-category",
    });

    const product = await productsRepository.create({
      name: "Quantity Test Product",
      slug: "quantity-test-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const invalidQuantities = [0, -1, 1.5, "invalid"];

    for (const quantity of invalidQuantities) {
      const response = await request(app.server)
        .put(`/api/quotes/${quote.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          items: [
            {
              productId: product.id,
              quantity,
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("message");
    }
  });

  it("should return 404 when quote does not exist", async () => {
    const { token } = await authenticateUser(app);
    const validUuid = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(app.server)
      .put(`/api/quotes/${validUuid}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "SENT",
      });

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 404 when new contact does not exist", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Contact Not Found Test",
      phone: "1515151515",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const nonExistentContactId = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        contactId: nonExistentContactId,
      });

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 404 when product in items does not exist", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Product Not Found Test",
      phone: "1616161616",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test notes",
    });

    const nonExistentProductId = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [
          {
            productId: nonExistentProductId,
            quantity: 2,
          },
        ],
      });

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 401 when no authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Unauthorized Test",
      phone: "1717171717",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Unauthorized test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .send({
        status: "SENT",
      });

    expect(response.status).toBe(401);
  });

  it("should return 401 when invalid authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Token Test",
      phone: "1818181818",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Invalid token test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", "Bearer invalid-token")
      .send({
        status: "SENT",
      });

    expect(response.status).toBe(401);
  });

  it("should handle empty request body gracefully", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Empty Body Test",
      phone: "1919191919",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Empty body test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(200);
    expect(response.body.quote).toEqual(
      expect.objectContaining({
        id: quote.id,
        status: "PENDING", // Should remain unchanged
        notes: "Empty body test", // Should remain unchanged
        contactId: contact.id, // Should remain unchanged
      }),
    );
  });

  it("should update quote and maintain data types", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Data Types Test",
      phone: "2020202020",
      email: "datatypes@test.com",
      address: "Rua dos Testes, 123",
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
      status: "PENDING",
      notes: "Original data types test",
    });

    const response = await request(app.server)
      .put(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        status: "WON",
        notes: "Updated data types test",
        items: [
          {
            productId: product.id,
            quantity: 3,
          },
        ],
      });

    expect(response.status).toBe(200);

    const updatedQuote = response.body.quote;

    // Validate data types
    expect(typeof updatedQuote.id).toBe("string");
    expect(typeof updatedQuote.contactId).toBe("string");
    expect(typeof updatedQuote.status).toBe("string");
    expect(typeof updatedQuote.notes).toBe("string");
    expect(typeof updatedQuote.createdAt).toBe("string");
    expect(typeof updatedQuote.updatedAt).toBe("string");

    // Validate values
    expect(updatedQuote.status).toBe("WON");
    expect(updatedQuote.notes).toBe("Updated data types test");
    expect(updatedQuote.contactId).toBe(contact.id);
  });
});
