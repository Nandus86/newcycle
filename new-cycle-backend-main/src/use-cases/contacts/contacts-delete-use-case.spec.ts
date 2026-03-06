import { describe, it, expect, beforeEach } from "vitest";
import { ContactDeleteUseCase } from "./contacts-delete-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Contact Delete Use Case", () => {
  let contactsRepository: InMemoryContactsRepository;
  let sut: ContactDeleteUseCase;

  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactDeleteUseCase(contactsRepository);
  });

  it("should be able to delete a contact", async () => {
    const contact = await contactsRepository.create({
      id: "contact-1",
      name: "John Doe",
      phone: "1234567890",
    });

    await sut.execute(contact.id);

    const contactDeleted = await contactsRepository.findById(contact.id);
    expect(contactDeleted).toBeNull();
  });

  it("should not be able to delete a contact with an invalid id", async () => {
    await expect(sut.execute("invalid-id")).rejects.toThrow(
      ResourceNotFoundError,
    );
  });
});
