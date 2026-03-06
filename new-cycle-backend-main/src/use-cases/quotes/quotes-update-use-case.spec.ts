import { describe, it, expect, beforeEach } from "vitest";
import { QuoteUpdateUseCase } from "./quotes-update-use-case.ts";
import { InMemoryQuotesRepository } from "@/repositories/in-memory/in-memory-quotes-repository.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { CotationStatus } from "@prisma/client";

let quotesRepository: InMemoryQuotesRepository;
let contactsRepository: InMemoryContactsRepository;
let productsRepository: InMemoryProductsRepository;
let sut: QuoteUpdateUseCase;

describe("Quote Update Use Case", () => {
  beforeEach(() => {
    quotesRepository = new InMemoryQuotesRepository();
    contactsRepository = new InMemoryContactsRepository();
    productsRepository = new InMemoryProductsRepository();
    sut = new QuoteUpdateUseCase(
      quotesRepository,
      contactsRepository,
      productsRepository,
    );
  });

  it("should be able to update a quote", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Original notes",
    });

    const updatedQuote = await sut.execute(quote.id, {
      status: CotationStatus.RESPONDED,
      notes: "Updated notes",
    });

    expect(updatedQuote.id).toBe(quote.id);
    expect(updatedQuote.status).toBe(CotationStatus.RESPONDED);
    expect(updatedQuote.notes).toBe("Updated notes");
  });

  it("should be able to update quote contact", async () => {
    const originalContact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const newContact = await contactsRepository.create({
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: originalContact.id },
      },
      status: CotationStatus.PENDING,
    });

    const updatedQuote = await sut.execute(quote.id, {
      contactId: newContact.id,
    });

    expect(updatedQuote.contactId).toBe(newContact.id);
  });

  it("should be able to update quote items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product1 = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      shortDescription: "teste",
      description: "Product description",
    });

    const product2 = await productsRepository.create({
      name: "Product 2",
      slug: "product-2",
      shortDescription: "teste",
      description: "Product description",
    });

    // Create quote with initial items
    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      items: {
        create: [
          {
            product: {
              connect: { id: product1.id },
            },
            quantity: 1,
          },
        ],
      },
    });

    const updatedQuote = await sut.execute(quote.id, {
      items: [
        {
          productId: product2.id,
          quantity: 3,
        },
      ],
    });

    expect(updatedQuote.id).toBe(quote.id);

    const updatedItems = quotesRepository.getQuoteItems(quote.id);
    expect(updatedItems).toHaveLength(1);
    expect(updatedItems[0].productId).toBe(product2.id);
    expect(updatedItems[0].quantity).toBe(3);
  });

  it("should be able to clear quote items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      shortDescription: "teste",
      description: "Product description",
    });

    // Create quote with initial items
    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      items: {
        create: [
          {
            product: {
              connect: { id: product.id },
            },
            quantity: 1,
          },
        ],
      },
    });

    const updatedQuote = await sut.execute(quote.id, {
      items: [],
    });

    expect(updatedQuote.id).toBe(quote.id);

    const updatedItems = quotesRepository.getQuoteItems(quote.id);
    expect(updatedItems).toHaveLength(0);
  });

  it("should be able to clear notes by setting null", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      notes: "Original notes",
    });

    const updatedQuote = await sut.execute(quote.id, {
      notes: "",
    });

    expect(updatedQuote.notes).toBeNull();
  });

  it("should not be able to update a non-existing quote", async () => {
    await expect(
      sut.execute("non-existing-quote-id", {
        status: CotationStatus.RESPONDED,
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not be able to update quote with non-existing contact", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    await expect(
      sut.execute(quote.id, {
        contactId: "non-existing-contact-id",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not be able to update quote items with non-existing product", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    await expect(
      sut.execute(quote.id, {
        items: [
          {
            productId: "non-existing-product-id",
            quantity: 1,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not update contact if the same contactId is provided", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    const updatedQuote = await sut.execute(quote.id, {
      contactId: contact.id,
      notes: "Updated notes",
    });

    expect(updatedQuote.contactId).toBe(contact.id);
    expect(updatedQuote.notes).toBe("Updated notes");
  });

  it("should handle empty update data", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Original notes",
    });

    const updatedQuote = await sut.execute(quote.id, {});

    expect(updatedQuote.id).toBe(quote.id);
    expect(updatedQuote.status).toBe(CotationStatus.PENDING);
    expect(updatedQuote.notes).toBe("Original notes");
  });
});
