import { describe, it, expect, beforeEach } from "vitest";
import { QuoteListUseCase } from "./quotes-list-use-case.ts";
import { InMemoryQuotesRepository } from "@/repositories/in-memory/in-memory-quotes-repository.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { CotationStatus } from "@prisma/client";

let quotesRepository: InMemoryQuotesRepository;
let contactsRepository: InMemoryContactsRepository;
let sut: QuoteListUseCase;

describe("Quote List Use Case", () => {
  beforeEach(() => {
    quotesRepository = new InMemoryQuotesRepository();
    contactsRepository = new InMemoryContactsRepository();
    sut = new QuoteListUseCase(quotesRepository);
  });

  it("should be able to list quotes", async () => {
    const contact1 = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const contact2 = await contactsRepository.create({
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
    });

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.PENDING,
      notes: "Quote 1",
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact2.id },
      },
      status: CotationStatus.RESPONDED,
      notes: "Quote 2",
    });

    const result = await sut.execute();

    expect(result.quotes).toHaveLength(2);
    expect(result.quotes).toEqual([
      expect.objectContaining({ id: "quote-1" }),
      expect.objectContaining({ id: "quote-2" }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should be able to list quotes with pagination", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.LOST,
    });

    const result = await sut.execute(undefined, undefined, 2, 1);

    expect(result.quotes).toHaveLength(2);
    expect(result.quotes).toEqual([
      expect.objectContaining({ id: "quote-2" }),
      expect.objectContaining({ id: "quote-3" }),
    ]);
    expect(result.total).toBe(3);
  });

  it("should be able to filter quotes by contact", async () => {
    const contact1 = await contactsRepository.create({
      id: "contact-1",
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const contact2 = await contactsRepository.create({
      id: "contact-2",
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
    });

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.PENDING,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact2.id },
      },
      status: CotationStatus.RESPONDED,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.LOST,
    });

    const result = await sut.execute({ contactId: contact1.id });

    expect(result.quotes).toHaveLength(2);
    expect(result.quotes).toEqual([
      expect.objectContaining({ id: "quote-1", contactId: contact1.id }),
      expect.objectContaining({ id: "quote-3", contactId: contact1.id }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should be able to filter quotes by status", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    const result = await sut.execute({ status: CotationStatus.PENDING });

    expect(result.quotes).toHaveLength(2);
    expect(result.quotes).toEqual([
      expect.objectContaining({
        id: "quote-1",
        status: CotationStatus.PENDING,
      }),
      expect.objectContaining({
        id: "quote-3",
        status: CotationStatus.PENDING,
      }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should be able to order quotes by createdAt", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const date1 = new Date("2024-01-01T10:00:00.000Z");
    const date2 = new Date("2024-01-02T10:00:00.000Z");
    const date3 = new Date("2024-01-03T10:00:00.000Z");

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
      createdAt: date2,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
      createdAt: date1,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.LOST,
      createdAt: date3,
    });

    const resultAsc = await sut.execute(undefined, { createdAt: "asc" });
    const resultDesc = await sut.execute(undefined, { createdAt: "desc" });

    expect(resultAsc.quotes).toHaveLength(3);
    expect(resultAsc.quotes[0].id).toBe("quote-2"); // oldest first
    expect(resultAsc.quotes[1].id).toBe("quote-1");
    expect(resultAsc.quotes[2].id).toBe("quote-3"); // newest last
    expect(resultAsc.total).toBe(3);

    expect(resultDesc.quotes).toHaveLength(3);
    expect(resultDesc.quotes[0].id).toBe("quote-3"); // newest first
    expect(resultDesc.quotes[1].id).toBe("quote-1");
    expect(resultDesc.quotes[2].id).toBe("quote-2"); // oldest last
    expect(resultDesc.total).toBe(3);
  });

  it("should be able to order quotes by status", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.LOST,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.RESPONDED,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact.id },
      },
      status: CotationStatus.PENDING,
    });

    const result = await sut.execute(undefined, { status: "asc" });

    expect(result.quotes).toHaveLength(3);
    expect(result.quotes[0].status).toBe(CotationStatus.LOST);
    expect(result.quotes[1].status).toBe(CotationStatus.PENDING);
    expect(result.quotes[2].status).toBe(CotationStatus.RESPONDED);
    expect(result.total).toBe(3);
  });

  it("should return empty array when no quotes exist", async () => {
    const result = await sut.execute();

    expect(result.quotes).toHaveLength(0);
    expect(result.quotes).toEqual([]);
    expect(result.total).toBe(0);
  });

  it("should use default pagination values", async () => {
    const contact = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    // Create 15 quotes to test default take value
    for (let i = 1; i <= 15; i++) {
      await quotesRepository.create({
        id: `quote-${i}`,
        contact: {
          connect: { id: contact.id },
        },
        status: CotationStatus.PENDING,
      });
    }

    const result = await sut.execute();

    // Default take should be 10
    expect(result.quotes).toHaveLength(10);
    expect(result.total).toBe(15);
  });

  it("should be able to combine filters, ordering, and pagination", async () => {
    const contact1 = await contactsRepository.create({
      name: "João Silva",
      phone: "(11) 99999-9999",
      email: "joao@example.com",
      address: "Rua das Flores, 100",
    });

    const contact2 = await contactsRepository.create({
      name: "Maria Santos",
      phone: "(11) 88888-8888",
      email: "maria@example.com",
      address: "Avenida Central, 200",
    });

    const date1 = new Date("2024-01-01T10:00:00.000Z");
    const date2 = new Date("2024-01-02T10:00:00.000Z");
    const date3 = new Date("2024-01-03T10:00:00.000Z");

    await quotesRepository.create({
      id: "quote-1",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.PENDING,
      createdAt: date1,
    });

    await quotesRepository.create({
      id: "quote-2",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.PENDING,
      createdAt: date3,
    });

    await quotesRepository.create({
      id: "quote-3",
      contact: {
        connect: { id: contact1.id },
      },
      status: CotationStatus.PENDING,
      createdAt: date2,
    });

    await quotesRepository.create({
      id: "quote-4",
      contact: {
        connect: { id: contact2.id },
      },
      status: CotationStatus.RESPONDED,
      createdAt: date2,
    });

    const result = await sut.execute(
      {
        contactId: contact1.id,
        status: CotationStatus.PENDING,
      },
      { createdAt: "desc" },
      2,
      0,
    );

    expect(result.quotes).toHaveLength(2);
    expect(result.quotes[0].id).toBe("quote-2"); // newest first
    expect(result.quotes[1].id).toBe("quote-3");
    expect(result.total).toBe(3);
    // quote-1 should be excluded due to take=2
  });
});
