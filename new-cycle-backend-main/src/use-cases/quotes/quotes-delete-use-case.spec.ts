import { describe, it, expect, beforeEach } from "vitest";
import { QuoteDeleteUseCase } from "./quotes-delete-use-case.ts";
import { InMemoryQuotesRepository } from "@/repositories/in-memory/in-memory-quotes-repository.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { CotationStatus } from "@prisma/client";

let quotesRepository: InMemoryQuotesRepository;
let contactsRepository: InMemoryContactsRepository;
let productsRepository: InMemoryProductsRepository;
let sut: QuoteDeleteUseCase;

describe("Quote Delete Use Case", () => {
  beforeEach(() => {
    quotesRepository = new InMemoryQuotesRepository();
    contactsRepository = new InMemoryContactsRepository();
    productsRepository = new InMemoryProductsRepository();
    sut = new QuoteDeleteUseCase(quotesRepository);
  });

  it("should be able to delete a quote", async () => {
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
      notes: "Quote to be deleted",
    });

    await sut.execute(quote.id);

    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();
  });

  it("should be able to delete a quote with items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      shortDescription: "Teste",
      description: "Product description",
    });

    const quote = await quotesRepository.create({
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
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

    // Verify quote and items exist before deletion
    const quoteBeforeDelete = await quotesRepository.findById(quote.id);
    const itemsBeforeDelete = quotesRepository.getQuoteItems(quote.id);
    expect(quoteBeforeDelete).not.toBeNull();
    expect(itemsBeforeDelete).toHaveLength(1);

    await sut.execute(quote.id);

    // Verify quote and items are deleted (cascade delete)
    const deletedQuote = await quotesRepository.findById(quote.id);
    const itemsAfterDelete = quotesRepository.getQuoteItems(quote.id);
    expect(deletedQuote).toBeNull();
    expect(itemsAfterDelete).toHaveLength(0);
  });

  it("should not be able to delete a non-existing quote", async () => {
    await expect(sut.execute("non-existing-quote-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should not affect other quotes when deleting one", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote1 = await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      notes: "Quote 1",
    });

    const quote2 = await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
      notes: "Quote 2",
    });

    const quote3 = await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.LOST,
      notes: "Quote 3",
    });

    // Delete the middle quote
    await sut.execute(quote2.id);

    // Verify other quotes still exist
    const remainingQuote1 = await quotesRepository.findById(quote1.id);
    const remainingQuote3 = await quotesRepository.findById(quote3.id);
    const deletedQuote2 = await quotesRepository.findById(quote2.id);

    expect(remainingQuote1).not.toBeNull();
    expect(remainingQuote1?.id).toBe("quote-1");
    expect(remainingQuote3).not.toBeNull();
    expect(remainingQuote3?.id).toBe("quote-3");
    expect(deletedQuote2).toBeNull();
  });

  it("should delete quote items but not affect items from other quotes", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product1 = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      shortDescription: "Teste",
      description: "Product description",
    });

    const product2 = await productsRepository.create({
      name: "Product 2",
      slug: "product-2",
      shortDescription: "Teste",
      description: "Product description",
    });

    const quote1 = await quotesRepository.create({
      id: "quote-1",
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

    const quote2 = await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      items: {
        create: [
          {
            product: {
              connect: { id: product2.id },
            },
            quantity: 2,
          },
        ],
      },
    });

    // Verify both quotes have items
    const quote1ItemsBefore = quotesRepository.getQuoteItems(quote1.id);
    const quote2ItemsBefore = quotesRepository.getQuoteItems(quote2.id);
    expect(quote1ItemsBefore).toHaveLength(1);
    expect(quote2ItemsBefore).toHaveLength(1);

    // Delete quote1
    await sut.execute(quote1.id);

    // Verify quote1 items are deleted but quote2 items remain
    const quote1ItemsAfter = quotesRepository.getQuoteItems(quote1.id);
    const quote2ItemsAfter = quotesRepository.getQuoteItems(quote2.id);
    expect(quote1ItemsAfter).toHaveLength(0);
    expect(quote2ItemsAfter).toHaveLength(1);
    expect(quote2ItemsAfter[0].productId).toBe(product2.id);
  });

  it("should handle deletion of quote with null notes", async () => {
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
      notes: null,
    });

    await sut.execute(quote.id);

    const deletedQuote = await quotesRepository.findById(quote.id);
    expect(deletedQuote).toBeNull();
  });

  it("should return void on successful deletion", async () => {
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

    const result = await sut.execute(quote.id);

    expect(result).toBeUndefined();
  });
});
