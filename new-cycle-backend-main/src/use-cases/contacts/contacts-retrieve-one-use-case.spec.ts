import { describe, it, expect, beforeEach } from "vitest";
import { ContactRetrieveOneUseCase } from "./contacts-retrieve-one-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Contact Retrieve One Use Case", () => {
  let contactsRepository: InMemoryContactsRepository;
  let sut: ContactRetrieveOneUseCase;

  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactRetrieveOneUseCase(contactsRepository);
  });

  it("should be able to retrieve a contact", async () => {
    const contact = await contactsRepository.create({
      id: "contact-1",
      name: "John Doe",
      phone: "1234567890",
    });

    const retrievedContact = await sut.execute(contact.id);

    expect(retrievedContact).toEqual(contact);
  });

  it("should not be able to retrieve a contact with an invalid id", async () => {
    await expect(sut.execute("invalid-id")).rejects.toThrow(
      ResourceNotFoundError,
    );
  });
});
