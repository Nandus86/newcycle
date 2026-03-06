import { describe, it, expect, beforeEach } from "vitest";
import { ContactListUseCase } from "./contacts-list-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";

describe("Contact List Use Case", () => {
  let contactsRepository: InMemoryContactsRepository;
  let sut: ContactListUseCase;

  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactListUseCase(contactsRepository);
  });

  it("should be able to list contacts", async () => {
    await contactsRepository.create({
      id: "contact-1",
      name: "John Doe",
      phone: "1234567890",
    });

    await contactsRepository.create({
      id: "contact-2",
      name: "Jane Doe",
      phone: "1234567891",
    });

    const result = await sut.execute();
    expect(result.contacts).toHaveLength(2);
    expect(result.total).toBe(2);
  });

  it("should be able to list contacts with pagination", async () => {
    await contactsRepository.create({
      id: "contact-1",
      name: "John Doe",
      phone: "1234567890",
    });

    await contactsRepository.create({
      id: "contact-2",
      name: "Jane Doe",
      phone: "1234567891",
    });

    const result = await sut.execute(undefined, undefined, 1, 1);

    expect(result.contacts).toHaveLength(1);
    expect(result.contacts[0].id).toEqual("contact-2");
    expect(result.total).toBe(2);
  });

  it("should be able to list contacts with order by", async () => {
    await contactsRepository.create({
      id: "contact-1",
      name: "Ana Maria",
      phone: "1234567890",
    });

    await contactsRepository.create({
      id: "contact-2",
      name: "Bruno Silva",
      phone: "1234567891",
    });

    const result = await sut.execute(undefined, {
      name: "desc",
    });

    expect(result.contacts[0].name).toEqual("Bruno Silva");
    expect(result.contacts[1].name).toEqual("Ana Maria");
  });

  it("should be able to list contacts with search", async () => {
    await contactsRepository.create({
      id: "contact-1",
      name: "John Doe",
      phone: "1234567890",
    });

    await contactsRepository.create({
      id: "contact-2",
      name: "Jane Doe",
      phone: "1234567891",
    });

    const result = await sut.execute({
      name: "John Doe",
    });

    expect(result.contacts).toHaveLength(1);
    expect(result.contacts[0].name).toEqual("John Doe");
    expect(result.total).toBe(1);
  });
});
