import { describe, it, expect, beforeEach } from "vitest";
import { QuoteRetrieveOneUseCase } from "./quotes-retrieve-one-use-case.ts";
import { InMemoryQuotesRepository } from "@/repositories/in-memory/in-memory-quotes-repository.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { CotationStatus } from "@prisma/client";

let quotesRepository: InMemoryQuotesRepository;
let contactsRepository: InMemoryContactsRepository;
let sut: QuoteRetrieveOneUseCase;

describe("Quote Retrieve One Use Case", () => {
  beforeEach(() => {
    quotesRepository = new InMemoryQuotesRepository();
    contactsRepository = new InMemoryContactsRepository();
    sut = new QuoteRetrieveOneUseCase(quotesRepository);
  });

  it("should be able to retrieve a quote with contact data", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    // Adicionar o contact no repositório de quotes para simular a relação
    quotesRepository.addContact(contact);

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Quote notes",
    });

    const retrievedQuote = await sut.execute(quote.id);

    // Verificar campos básicos do quote
    expect(retrievedQuote.id).toBe(quote.id);
    expect(retrievedQuote.contactId).toBe(contact.id);
    expect(retrievedQuote.status).toBe(CotationStatus.PENDING);
    expect(retrievedQuote.notes).toBe("Quote notes");

    // Verificar dados do contact incluído
    expect(retrievedQuote.contact).not.toBeNull();
    expect(retrievedQuote.contact?.id).toBe(contact.id);
    expect(retrievedQuote.contact?.name).toBe("João Silva");
    expect(retrievedQuote.contact?.phone).toBe("(11) 99999-9999");
    expect(retrievedQuote.contact?.email).toBe("joao@example.com");
    expect(retrievedQuote.contact?.address).toBe("Rua das Flores, 100");

    // Verificar que items está presente (mesmo que vazio)
    expect(retrievedQuote.items).toBeDefined();
    expect(Array.isArray(retrievedQuote.items)).toBe(true);
    expect(retrievedQuote.items).toHaveLength(0);
  });

  it("should be able to retrieve a quote with items and products", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    // Adicionar contact e produto no repositório de quotes
    quotesRepository.addContact(contact);
    quotesRepository.addProduct({
      id: "product-1",
      name: "Produto Teste",
      slug: "produto-teste",
      description: "Descrição do produto",
      categoryId: "category-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "DRAFT",
      isFeatured: false,
      shortDescription: "",
      metaDescription: null,
      metaTitle: null,
      videoId: null,
      featuredImageId: null,
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Quote with items",
      items: {
        create: [
          {
            product: {
              connect: { id: "product-1" },
            },
            quantity: 5,
          },
        ],
      },
    });

    const retrievedQuote = await sut.execute(quote.id);

    // Verificar dados do quote
    expect(retrievedQuote.id).toBe(quote.id);
    expect(retrievedQuote.notes).toBe("Quote with items");

    // Verificar contact
    expect(retrievedQuote.contact?.id).toBe(contact.id);
    expect(retrievedQuote.contact?.name).toBe("João Silva");

    // Verificar items
    expect(retrievedQuote.items).toHaveLength(1);
    const item = retrievedQuote.items[0];
    expect(item.quantity).toBe(5);
    expect(item.product).toBeDefined();
    expect(item.product?.id).toBe("product-1");
    expect(item.product?.name).toBe("Produto Teste");
    expect(item.product?.slug).toBe("produto-teste");
  });

  it("should not be able to retrieve a non-existing quote", async () => {
    await expect(sut.execute("non-existing-quote-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should be able to retrieve a quote with null notes", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    quotesRepository.addContact(contact);

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: null,
    });

    const retrievedQuote = await sut.execute(quote.id);

    expect(retrievedQuote.contact?.id).toBe(contact.id);
    expect(retrievedQuote.notes).toBeNull();
    expect(retrievedQuote.items).toHaveLength(0);
  });

  it("should be able to retrieve a quote with null contact fields", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: null, // email pode ser null
      address: null, // address pode ser null
    });

    quotesRepository.addContact(contact);

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Quote with null contact fields",
    });

    const retrievedQuote = await sut.execute(quote.id);

    expect(retrievedQuote.contact?.id).toBe(contact.id);
    expect(retrievedQuote.contact?.name).toBe("João Silva");
    expect(retrievedQuote.contact?.phone).toBe("(11) 99999-9999");
    expect(retrievedQuote.contact?.email).toBeNull();
    expect(retrievedQuote.contact?.address).toBeNull();
  });

  it("should be able to retrieve a quote with different status", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    quotesRepository.addContact(contact);

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
      notes: "Responded notes",
    });

    const retrievedQuote = await sut.execute(quote.id);

    expect(retrievedQuote.status).toBe(CotationStatus.RESPONDED);
    expect(retrievedQuote.notes).toBe("Responded notes");
    expect(retrievedQuote.contact?.id).toBe(contact.id);
  });

  it("should return the quote with all payload fields properly structured", async () => {
    const contact = await contactsRepository.create({
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
    });

    quotesRepository.addContact(contact);
    quotesRepository.addProduct({
      id: "product-2",
      name: "Produto Premium",
      slug: "produto-premium",
      description: "Descrição premium",
      categoryId: "category-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "DRAFT",
      isFeatured: false,
      shortDescription: "",
      metaDescription: null,
      metaTitle: null,
      videoId: null,
      featuredImageId: null,
    });

    const createdAt = new Date("2024-01-01T10:00:00.000Z");
    const updatedAt = new Date("2024-01-02T15:30:00.000Z");

    const quote = await quotesRepository.create({
      id: "custom-quote-id",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.LOST,
      notes: "Custom quote with specific dates",
      createdAt,
      updatedAt,
      items: {
        create: [
          {
            product: {
              connect: { id: "product-2" },
            },
            quantity: 3,
          },
        ],
      },
    });

    const retrievedQuote = await sut.execute(quote.id);

    // Verificar estrutura base do quote
    expect(retrievedQuote.id).toBe("custom-quote-id");
    expect(retrievedQuote.contactId).toBe(contact.id);
    expect(retrievedQuote.status).toBe(CotationStatus.LOST);
    expect(retrievedQuote.notes).toBe("Custom quote with specific dates");
    expect(retrievedQuote.createdAt).toEqual(createdAt);
    expect(retrievedQuote.updatedAt).toEqual(updatedAt);

    // Verificar estrutura do contact
    expect(retrievedQuote.contact).toEqual({
      id: contact.id,
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
    });

    // Verificar estrutura dos items
    expect(retrievedQuote.items).toHaveLength(1);
    const item = retrievedQuote.items[0];
    expect(item).toEqual({
      id: expect.any(String),
      quantity: 3,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      product: {
        id: "product-2",
        name: "Produto Premium",
        slug: "produto-premium",
      },
    });
  });

  it("should handle quote with missing contact gracefully", async () => {
    // Simular um cenário onde o contact foi deletado mas o quote ainda existe
    const quote = await quotesRepository.create({
      contact: {
        connect: { id: "deleted-contact-id" },
      },
      status: CotationStatus.PENDING,
      notes: "Quote with missing contact",
    });

    const retrievedQuote = await sut.execute(quote.id);

    expect(retrievedQuote.id).toBe(quote.id);
    expect(retrievedQuote.contactId).toBe("deleted-contact-id");
    expect(retrievedQuote.contact).toBeNull(); // Contact não encontrado
    expect(retrievedQuote.items).toHaveLength(0);
  });
});
