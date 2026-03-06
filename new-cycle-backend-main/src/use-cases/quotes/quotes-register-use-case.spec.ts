import { describe, it, expect, beforeEach } from "vitest";
import { QuoteRegisterUseCase } from "./quotes-register-use-case.ts";
import { InMemoryQuotesRepository } from "@/repositories/in-memory/in-memory-quotes-repository.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { CotationStatus } from "@prisma/client";

let quotesRepository: InMemoryQuotesRepository;
let contactsRepository: InMemoryContactsRepository;
let productsRepository: InMemoryProductsRepository;
let sut: QuoteRegisterUseCase;

describe("Quote Register Use Case", () => {
  beforeEach(() => {
    quotesRepository = new InMemoryQuotesRepository();
    contactsRepository = new InMemoryContactsRepository();
    productsRepository = new InMemoryProductsRepository();
    sut = new QuoteRegisterUseCase(
      quotesRepository,
      contactsRepository,
      productsRepository,
    );
  });

  it("should be able to register a quote", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      description: "Product description",
      shortDescription: "teste",
    });

    const quote = await sut.execute({
      contactId: contact.id,
      status: CotationStatus.PENDING,
      notes: "Quote notes",
      items: [
        {
          productId: product.id,
          quantity: 2,
        },
      ],
    });

    expect(quote.id).toEqual(expect.any(String));
    expect(quote.contactId).toBe(contact.id);
    expect(quote.status).toBe(CotationStatus.PENDING);
    expect(quote.notes).toBe("Quote notes");
  });

  it("should be able to register a quote without items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await sut.execute({
      contactId: contact.id,
      notes: "Quote without items",
    });

    expect(quote.id).toEqual(expect.any(String));
    expect(quote.contactId).toBe(contact.id);
    expect(quote.notes).toBe("Quote without items");
  });

  it("should be able to register a quote with default status", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const quote = await sut.execute({
      contactId: contact.id,
    });

    expect(quote.status).toBe(CotationStatus.PENDING);
  });

  it("should be able to register a quote with multiple items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product1 = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      description: "Product description",
      shortDescription: "teste",
    });

    const product2 = await productsRepository.create({
      name: "Product 2",
      slug: "product-2",
      description: "Product description",
      shortDescription: "teste",
    });

    const quote = await sut.execute({
      contactId: contact.id,
      items: [
        {
          productId: product1.id,
          quantity: 2,
        },
        {
          productId: product2.id,
          quantity: 1,
        },
      ],
    });

    expect(quote.id).toEqual(expect.any(String));

    const quoteItems = quotesRepository.getQuoteItems(quote.id);
    expect(quoteItems).toHaveLength(2);
    expect(quoteItems[0].productId).toBe(product1.id);
    expect(quoteItems[0].quantity).toBe(2);
    expect(quoteItems[1].productId).toBe(product2.id);
    expect(quoteItems[1].quantity).toBe(1);
  });

  it("should not be able to register a quote with non-existing contact", async () => {
    await expect(
      sut.execute({
        contactId: "non-existing-contact-id",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not be able to register a quote with non-existing product", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    await expect(
      sut.execute({
        contactId: contact.id,
        items: [
          {
            productId: "non-existing-product-id",
            quantity: 1,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not be able to register a quote when some products don't exist", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      description: "Product description",
      shortDescription: "teste",
    });

    await expect(
      sut.execute({
        contactId: contact.id,
        items: [
          {
            productId: product.id,
            quantity: 1,
          },
          {
            productId: "non-existing-product-id",
            quantity: 2,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should handle duplicate products in items", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const product = await productsRepository.create({
      name: "Product 1",
      slug: "product-1",
      description: "Product description",
      shortDescription: "teste",
    });

    const quote = await sut.execute({
      contactId: contact.id,
      items: [
        {
          productId: product.id,
          quantity: 1,
        },
        {
          productId: product.id,
          quantity: 2,
        },
      ],
    });

    expect(quote.id).toEqual(expect.any(String));

    const quoteItems = quotesRepository.getQuoteItems(quote.id);
    expect(quoteItems).toHaveLength(2);
  });
});
