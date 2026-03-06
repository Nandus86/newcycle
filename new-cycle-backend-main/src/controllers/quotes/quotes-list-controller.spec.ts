import { app } from "@/app.ts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import type { QuotePayload } from "@/repositories/quotes-repository.ts";
import { prisma } from "@/config/prisma.ts";

describe("Quotes List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  beforeEach(async () => {
    await prisma.$executeRawUnsafe(`
      TRUNCATE TABLE "contacts","quotes","product_categories","products"
      RESTART IDENTITY CASCADE;
    `);
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list quotes without filters", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "List Test Contact",
      phone: "1234567890",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "First quote",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SENT",
      notes: "Second quote",
    });

    const response = await request(app.server)
      .get("/api/quotes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(2);
    expect(response.body.quotes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contactId: contact.id,
          status: "PENDING",
          notes: "First quote",
          contact: expect.objectContaining({
            id: contact.id,
            name: "List Test Contact",
            phone: "1234567890",
          }),
          items: expect.any(Array),
        }),
        expect.objectContaining({
          contactId: contact.id,
          status: "SENT",
          notes: "Second quote",
          contact: expect.objectContaining({
            id: contact.id,
            name: "List Test Contact",
            phone: "1234567890",
          }),
          items: expect.any(Array),
        }),
      ]),
    );
  });

  it("should be able to list quotes with items", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Items Test Contact",
      phone: "2222222222",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "List Items Category",
      slug: "list-items-category",
    });

    const product = await productsRepository.create({
      name: "List Items Product",
      slug: "list-items-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "RESPONDED",
      notes: "Quote with items",
      items: {
        create: [
          {
            product: {
              connect: { id: product.id },
            },
            quantity: 3,
          },
        ],
      },
    });

    const response = await request(app.server)
      .get("/api/quotes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contactId: contact.id,
          status: "RESPONDED",
          notes: "Quote with items",
          items: expect.arrayContaining([
            expect.objectContaining({
              quantity: 3,
              product: expect.objectContaining({
                id: product.id,
                name: "List Items Product",
                slug: "list-items-product",
              }),
            }),
          ]),
        }),
      ]),
    );
  });

  it("should be able to filter quotes by contactId", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact1 = await contactsRepository.create({
      name: "Filter Contact 1",
      phone: "3333333333",
    });

    const contact2 = await contactsRepository.create({
      name: "Filter Contact 2",
      phone: "4444444444",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "PENDING",
      notes: "Quote for contact 1",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact2.id },
      },
      status: "PENDING",
      notes: "Quote for contact 2",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "SENT",
      notes: "Another quote for contact 1",
    });

    const response = await request(app.server)
      .get(`/api/quotes?contactId=${contact1.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(2);
    expect(response.body.quotes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contactId: contact1.id,
          notes: "Quote for contact 1",
        }),
        expect.objectContaining({
          contactId: contact1.id,
          notes: "Another quote for contact 1",
        }),
      ]),
    );

    // Verify no quotes from contact2 are included
    expect(
      response.body.quotes.every(
        (quote: QuotePayload) => quote.contactId === contact1.id,
      ),
    ).toBe(true);
  });

  it("should be able to filter quotes by status", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Status Filter Contact",
      phone: "5555555555",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Pending quote",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "WON",
      notes: "Won quote",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "LOST",
      notes: "Lost quote",
    });

    const response = await request(app.server)
      .get("/api/quotes?status=WON")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(1);
    expect(response.body.quotes[0]).toEqual(
      expect.objectContaining({
        status: "WON",
        notes: "Won quote",
        contactId: contact.id,
      }),
    );
  });

  it("should be able to filter quotes by multiple statuses", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Multiple Status Contact",
      phone: "6666666666",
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
      await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status,
        notes: `Quote with ${status} status`,
      });
    }

    for (const status of statuses) {
      const response = await request(app.server)
        .get(`/api/quotes?status=${status}`)
        .set("Authorization", `Bearer ${token}`);
      console.log(response.body.quotes);
      expect(response.status).toBe(200);
      expect(response.body.quotes).toHaveLength(1);
      expect(response.body.quotes[0].status).toBe(status);
      expect(response.body.quotes[0].notes).toBe(`Quote with ${status} status`);
    }
  });

  it("should be able to combine contactId and status filters", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact1 = await contactsRepository.create({
      name: "Combined Filter Contact 1",
      phone: "7777777777",
    });

    const contact2 = await contactsRepository.create({
      name: "Combined Filter Contact 2",
      phone: "8888888888",
    });

    // Contact 1 quotes
    await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "PENDING",
      notes: "Contact 1 pending",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "WON",
      notes: "Contact 1 won",
    });

    // Contact 2 quotes
    await quotesRepository.create({
      contact: {
        connect: { id: contact2.id },
      },
      status: "PENDING",
      notes: "Contact 2 pending",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact2.id },
      },
      status: "WON",
      notes: "Contact 2 won",
    });

    const response = await request(app.server)
      .get(`/api/quotes?contactId=${contact1.id}&status=WON`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(1);
    expect(response.body.quotes[0]).toEqual(
      expect.objectContaining({
        contactId: contact1.id,
        status: "WON",
        notes: "Contact 1 won",
      }),
    );
  });

  it("should be able to order quotes by createdAt ascending", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Order Test Contact",
      phone: "9999999999",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "First quote chronologically",
    });

    // Wait to ensure different timestamps
    await new Promise((resolve) => setTimeout(resolve, 10));

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Second quote chronologically",
    });

    const response = await request(app.server)
      .get("/api/quotes?orderByCreatedAt=asc")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(2);
    expect(response.body.quotes[0].notes).toBe("First quote chronologically");
    expect(response.body.quotes[1].notes).toBe("Second quote chronologically");

    // Verify timestamps are indeed in ascending order
    const firstDate = new Date(response.body.quotes[0].createdAt);
    const secondDate = new Date(response.body.quotes[1].createdAt);
    expect(firstDate.getTime()).toBeLessThanOrEqual(secondDate.getTime());
  });

  it("should be able to order quotes by createdAt descending", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Order Desc Test Contact",
      phone: "1010101010",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Earlier quote",
    });

    // Wait to ensure different timestamps
    await new Promise((resolve) => setTimeout(resolve, 10));

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Later quote",
    });

    const response = await request(app.server)
      .get("/api/quotes?orderByCreatedAt=desc")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(2);
    expect(response.body.quotes[0].notes).toBe("Later quote");
    expect(response.body.quotes[1].notes).toBe("Earlier quote");

    // Verify timestamps are indeed in descending order
    const firstDate = new Date(response.body.quotes[0].createdAt);
    const secondDate = new Date(response.body.quotes[1].createdAt);
    expect(firstDate.getTime()).toBeGreaterThanOrEqual(secondDate.getTime());
  });

  it("should be able to paginate quotes with take parameter", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Pagination Test Contact",
      phone: "1111111111",
    });

    // Create 5 quotes
    for (let i = 1; i <= 5; i++) {
      await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status: "PENDING",
        notes: `Quote ${i}`,
      });
    }

    const response = await request(app.server)
      .get("/api/quotes?take=3")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(3);
  });

  it("should be able to paginate quotes with skip parameter", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Skip Test Contact",
      phone: "1212121212",
    });

    // Create 5 quotes with different notes to identify them
    const notesList = [];
    for (let i = 1; i <= 5; i++) {
      await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status: "PENDING",
        notes: `Skip Quote ${i}`,
      });
      notesList.push(`Skip Quote ${i}`);
    }

    const response = await request(app.server)
      .get("/api/quotes?skip=2")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(3); // 5 total - 2 skipped = 3
  });

  it("should be able to combine skip and take for pagination", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Full Pagination Contact",
      phone: "1313131313",
    });

    // Create 10 quotes
    for (let i = 1; i <= 10; i++) {
      await quotesRepository.create({
        contact: {
          connect: { id: contact.id },
        },
        status: "PENDING",
        notes: `Pagination Quote ${i}`,
      });
    }

    // Get second page with 3 items per page
    const response = await request(app.server)
      .get("/api/quotes?skip=3&take=3")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(3);
  });

  it("should handle combination of all query parameters", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact1 = await contactsRepository.create({
      name: "Complex Query Contact 1",
      phone: "1414141414",
    });

    const contact2 = await contactsRepository.create({
      name: "Complex Query Contact 2",
      phone: "1515151515",
    });

    // Create multiple quotes for contact 1
    for (let i = 1; i <= 5; i++) {
      await quotesRepository.create({
        contact: {
          connect: { id: contact1.id },
        },
        status: "WON",
        notes: `Contact 1 Won Quote ${i}`,
      });
    }

    // Create quotes for contact 2 (should be filtered out)
    await quotesRepository.create({
      contact: {
        connect: { id: contact2.id },
      },
      status: "WON",
      notes: "Contact 2 Won Quote",
    });

    // Create different status quotes for contact 1 (should be filtered out)
    await quotesRepository.create({
      contact: {
        connect: { id: contact1.id },
      },
      status: "LOST",
      notes: "Contact 1 Lost Quote",
    });

    const response = await request(app.server)
      .get(
        `/api/quotes?contactId=${contact1.id}&status=WON&orderByCreatedAt=asc&skip=1&take=2`,
      )
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(2);

    // Verify all quotes belong to contact1 and have WON status
    response.body.quotes.forEach((quote: QuotePayload) => {
      expect(quote.contactId).toBe(contact1.id);
      expect(quote.status).toBe("WON");
      expect(quote.notes).toContain("Contact 1 Won Quote");
    });
  });

  it("should return empty array when no quotes match filters", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "No Match Contact",
      phone: "1616161616",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Only pending quote",
    });

    const response = await request(app.server)
      .get("/api/quotes?status=WON")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(0);
    expect(response.body.quotes).toEqual([]);
  });

  it("should return 400 when contactId is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get("/api/quotes?contactId=invalid-uuid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when status is invalid", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get("/api/quotes?status=INVALID_STATUS")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when orderByCreatedAt is invalid", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get("/api/quotes?orderByCreatedAt=invalid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when take is not a number", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get("/api/quotes?take=invalid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should handle very large take and skip values", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Large Values Contact",
      phone: "1818181818",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "PENDING",
      notes: "Test quote for large values",
    });

    const response = await request(app.server)
      .get("/api/quotes?take=99999&skip=99999")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(0); // Should skip all available quotes
  });

  it("should return 401 when no authentication token is provided", async () => {
    const response = await request(app.server).get("/api/quotes");

    expect(response.status).toBe(401);
  });

  it("should return 401 when invalid authentication token is provided", async () => {
    const response = await request(app.server)
      .get("/api/quotes")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should return proper data structure for all quotes fields", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();
    const productCategoriesRepository = new PrismaProductCategoriesRepository();
    const productsRepository = new PrismaProductsRepository();

    const contact = await contactsRepository.create({
      name: "Data Structure Contact",
      phone: "1919191919",
      email: "structure@test.com",
      address: "Rua Estrutura, 250",
    });

    const productCategory = await productCategoriesRepository.create({
      name: "Structure Category",
      slug: "structure-category",
    });

    const product = await productsRepository.create({
      name: "Structure Product",
      slug: "structure-product",
      category: { connect: { id: productCategory.id } },
      description: "teste",
      shortDescription: "teste",
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "WON",
      notes: "Data structure validation",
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
      .get("/api/quotes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(1);

    const quote = response.body.quotes[0];

    // Validate quote structure and types
    expect(typeof quote.id).toBe("string");
    expect(typeof quote.contactId).toBe("string");
    expect(typeof quote.status).toBe("string");
    expect(typeof quote.notes).toBe("string");
    expect(typeof quote.createdAt).toBe("string");
    expect(typeof quote.updatedAt).toBe("string");

    // Validate contact structure and types
    expect(typeof quote.contact).toBe("object");
    expect(typeof quote.contact.id).toBe("string");
    expect(typeof quote.contact.name).toBe("string");
    expect(typeof quote.contact.phone).toBe("string");
    expect(typeof quote.contact.email).toBe("string");
    expect(typeof quote.contact.address).toBe("string");
    expect(typeof quote.contact.createdAt).toBe("string");
    expect(typeof quote.contact.updatedAt).toBe("string");

    // Validate items structure and types
    expect(Array.isArray(quote.items)).toBe(true);
    expect(quote.items).toHaveLength(1);

    const item = quote.items[0];
    expect(typeof item.id).toBe("string");
    expect(typeof item.quantity).toBe("number");
    expect(typeof item.createdAt).toBe("string");
    expect(typeof item.updatedAt).toBe("string");

    // Validate product structure and types
    expect(typeof item.product).toBe("object");
    expect(typeof item.product.id).toBe("string");
    expect(typeof item.product.name).toBe("string");
    expect(typeof item.product.slug).toBe("string");
  });

  it("should handle quotes with null notes and contact optional fields", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();
    const quotesRepository = new PrismaQuotesRepository();

    const contact = await contactsRepository.create({
      name: "Null Fields Contact",
      phone: "2020202020",
      // email and address will be null
    });

    await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: "SPAM",
      notes: null,
    });

    const response = await request(app.server)
      .get("/api/quotes")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.quotes).toHaveLength(1);

    const quote = response.body.quotes[0];
    expect(quote.notes).toBeNull();
    expect(quote.contact.email).toBeNull();
    expect(quote.contact.address).toBeNull();
  });
});
