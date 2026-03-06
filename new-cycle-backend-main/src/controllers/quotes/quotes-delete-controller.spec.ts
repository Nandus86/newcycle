import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

describe("Quotes Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a quote without items", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Delete Test Contact",
      phone: "1234567890",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Quote to be deleted",
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    // Verify the quote was actually deleted
    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();
  });

  it("should be able to delete a quote with items (cascade delete)", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Delete With Items Contact",
      phone: "2222222222",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Delete Items Category",
      slug: "delete-items-category",
    });

    const product1 = await productsRepository.create({
      name: "Delete Product 1",
      slug: "delete-product-1",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const product2 = await productsRepository.create({
      name: "Delete Product 2",
      slug: "delete-product-2",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SENT",
      notes: "Quote with items to be deleted",
      items: {
        create: [
          {
            product: {
              connect: { id: product1.id },
            },
            quantity: 3,
          },
          {
            product: {
              connect: { id: product2.id },
            },
            quantity: 5,
          },
        ],
      },
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    // Verify the quote and its items were deleted
    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();

    // Verify products still exist (should not be cascade deleted)
    const product1Exists = await productsRepository.findById(product1.id);
    const product2Exists = await productsRepository.findById(product2.id);
    expect(product1Exists).not.toBeNull();
    expect(product2Exists).not.toBeNull();
  });

  it("should be able to delete quotes with different statuses", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Status Delete Contact",
      phone: "3333333333",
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
        notes: `Quote with ${status} status to delete`,
      });

      const response = await request(app.server)
        .delete(`/api/quotes/${quote.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});

      // Verify deletion
      const deletedQuote = await quotesRepository.findById(quote.id);
      expect(deletedQuote).toBeNull();
    }
  });

  it("should be able to delete a quote with null notes", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Null Notes Delete Contact",
      phone: "4444444444",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "RESPONDED",
      notes: null,
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    // Verify deletion
    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();
  });

  it("should not affect the contact when deleting a quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Contact Preservation Test",
      phone: "5555555555",
      email: "preserve@test.com",
      address: "Rua da Lua, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "WON",
      notes: "Quote deletion should not affect contact",
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify quote is deleted
    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();

    // Verify contact still exists and is unchanged
    const existingContact = await contactsRepository.findById(contact.id);
    expect(existingContact).not.toBeNull();
    expect(existingContact).toEqual(
      expect.objectContaining({
        id: contact.id,
        name: "Contact Preservation Test",
        phone: "5555555555",
        email: "preserve@test.com",
        address: "Rua da Lua, 100",
      }),
    );
  });

  it("should be able to delete one quote without affecting other quotes from the same contact", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Multiple Quotes Contact",
      phone: "6666666666",
    });

    const quote1 = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Quote 1 - to be deleted",
    });

    const quote2 = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SENT",
      notes: "Quote 2 - should remain",
    });

    const quote3 = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "WON",
      notes: "Quote 3 - should remain",
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote1.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify only quote1 is deleted
    const deletedQuote = await quotesRepository.findById(quote1.id);
    expect(deletedQuote).toBeNull();

    // Verify other quotes still exist
    const existingQuote2 = await quotesRepository.findById(quote2.id);
    const existingQuote3 = await quotesRepository.findById(quote3.id);

    expect(existingQuote2).not.toBeNull();
    expect(existingQuote2!.notes).toBe("Quote 2 - should remain");

    expect(existingQuote3).not.toBeNull();
    expect(existingQuote3!.notes).toBe("Quote 3 - should remain");
  });

  it("should be able to delete multiple quotes sequentially", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Sequential Delete Contact",
      phone: "7777777777",
    });

    // Create 3 quotes
    const quotes = [];
    for (let i = 1; i <= 3; i++) {
      const quote = await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status: "PENDING",
        notes: `Sequential quote ${i}`,
      });
      quotes.push(quote);
    }

    // Delete each quote sequentially
    for (const quote of quotes) {
      const response = await request(app.server)
        .delete(`/api/quotes/${quote.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(204);

      // Verify the quote is deleted
      const deletedQuote = await quotesRepository.findById(quote.id);
      expect(deletedQuote).toBeNull();
    }
  });

  it("should return 400 when quote id is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete("/api/quotes/invalid-uuid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
    expect(response.body.message).toContain("Invalid UUID");
  });

  it("should return 400 when quote id contains special characters", async () => {
    const { token } = await authenticateUser(app);

    const invalidIds = [
      "quote-id-with-dashes",
      "quote_id_with_underscores",
      "123-abc-456",
      "special@chars#here",
      "spaces in id",
    ];

    for (const invalidId of invalidIds) {
      const response = await request(app.server)
        .delete(`/api/quotes/${invalidId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("message");
    }
  });

  it("should return 404 when quote does not exist", async () => {
    const { token } = await authenticateUser(app);
    const nonExistentId = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(app.server)
      .delete(`/api/quotes/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 404 when trying to delete an already deleted quote", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Double Delete Contact",
      phone: "8888888888",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "LOST",
      notes: "Quote to be deleted twice",
    });

    // First deletion should succeed
    const firstResponse = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(firstResponse.status).toBe(204);

    // Second deletion should return 404
    const secondResponse = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(secondResponse.status).toBe(404);
    expect(secondResponse.body).toHaveProperty("message");
  });

  it("should return 401 when no authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Unauthorized Delete Contact",
      phone: "9999999999",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SPAM",
      notes: "Unauthorized deletion test",
    });

    const response = await request(app.server).delete(
      `/api/quotes/${quote.id}`,
    );

    expect(response.status).toBe(401);

    // Verify the quote still exists
    const existingQuote = await quotesRepository.findById(quote.id);
    expect(existingQuote).not.toBeNull();
  });

  it("should return 401 when invalid authentication token is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Invalid Token Delete Contact",
      phone: "1010101010",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "RESPONDED",
      notes: "Invalid token deletion test",
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", "Bearer invalid-token-here");

    expect(response.status).toBe(401);

    // Verify the quote still exists
    const existingQuote = await quotesRepository.findById(quote.id);
    expect(existingQuote).not.toBeNull();
  });

  it("should return 401 when malformed authorization header is provided", async () => {
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Malformed Header Contact",
      phone: "1111111111",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Malformed header test",
    });

    const malformedHeaders = [
      "invalid-token",
      "Basic dGVzdDp0ZXN0", // Basic auth instead of Bearer
      "Bearer", // Missing token
      "Bearer ", // Empty token
      "", // Empty header
    ];

    for (const header of malformedHeaders) {
      const response = await request(app.server)
        .delete(`/api/quotes/${quote.id}`)
        .set("Authorization", header);

      expect(response.status).toBe(401);
    }

    // Verify the quote still exists after all attempts
    const existingQuote = await quotesRepository.findById(quote.id);
    expect(existingQuote).not.toBeNull();
  });

  it("should not return any sensitive information in error responses", async () => {
    const { token } = await authenticateUser(app);

    // Test with non-existent quote
    const response = await request(app.server)
      .delete("/api/quotes/123e4567-e89b-12d3-a456-426614174000")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");

    // Ensure no database details or stack traces are exposed
    expect(response.body.message).not.toContain("database");
    expect(response.body.message).not.toContain("prisma");
    expect(response.body.message).not.toContain("sql");
    expect(response.body).not.toHaveProperty("stack");
    expect(response.body).not.toHaveProperty("details");
  });

  it("should maintain referential integrity after deletion", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Referential Integrity Contact",
      phone: "1313131313",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Integrity Category",
      slug: "integrity-category",
    });

    const product = await productsRepository.create({
      name: "Integrity Product",
      slug: "integrity-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "LOST",
      notes: "Referential integrity test",
      items: {
        create: [
          {
            product: {
              connect: { id: product.id },
            },
            quantity: 2,
          },
        ],
      },
    });

    const response = await request(app.server)
      .delete(`/api/quotes/${quote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify quote is deleted
    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();

    // Verify related entities still exist and are not affected
    const existingContact = await contactsRepository.findById(contact.id);
    const existingProduct = await productsRepository.findById(product.id);
    const existingCategory = await productCategoriesRepository.findById(
      productCategory.id,
    );

    expect(existingContact).not.toBeNull();
    expect(existingProduct).not.toBeNull();
    expect(existingCategory).not.toBeNull();
  });

  it("should handle edge case with very long UUID-like strings", async () => {
    const { token } = await authenticateUser(app);

    const tooLongId = "123e4567-e89b-12d3-a456-426614174000-extra-chars";

    const response = await request(app.server)
      .delete(`/api/quotes/${tooLongId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should provide consistent response format for all error cases", async () => {
    const { token } = await authenticateUser(app);

    const testCases = [
      { id: "invalid-uuid", expectedStatus: 400 },
      { id: "123e4567-e89b-12d3-a456-426614174000", expectedStatus: 404 },
    ];

    for (const testCase of testCases) {
      const response = await request(app.server)
        .delete(`/api/quotes/${testCase.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(testCase.expectedStatus);
      expect(response.body).toHaveProperty("message");
      expect(typeof response.body.message).toBe("string");
      expect(response.body.message.length).toBeGreaterThan(0);
    }
  });
});
