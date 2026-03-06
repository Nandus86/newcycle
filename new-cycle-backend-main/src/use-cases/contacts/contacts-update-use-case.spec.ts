import { describe, it, expect, beforeEach } from "vitest";
import { ContactUpdateUseCase } from "./contacts-update-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Contact Update Use Case", () => {
  let contactsRepository: InMemoryContactsRepository;
  let sut: ContactUpdateUseCase;

  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactUpdateUseCase(contactsRepository);
  });

  it("should be able to update a contact", async () => {
    const contact = await contactsRepository.create({
      name: "John Doe",
      phone: "1234567890",
    });

    const updatedContact = await sut.execute(contact.id, {
      name: "Jane Doe",
    });

    expect(updatedContact.name).toEqual("Jane Doe");
  });

  it("should not be able to update a contact that does not exist", async () => {
    await expect(
      sut.execute("non-existent-id", {
        name: "Jane Doe",
      }),
    ).rejects.toThrow(ResourceNotFoundError);
  });
});
