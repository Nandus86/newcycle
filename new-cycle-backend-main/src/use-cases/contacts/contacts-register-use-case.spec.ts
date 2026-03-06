import { describe, it, expect, beforeEach } from "vitest";
import { ContactRegisterUseCase } from "./contacts-register-use-case.ts";
import { InMemoryContactsRepository } from "@/repositories/in-memory/in-memory-contacts-repository.ts";

describe("Contact Register Use Case", () => {
  let contactsRepository: InMemoryContactsRepository;
  let sut: ContactRegisterUseCase;

  beforeEach(() => {
    contactsRepository = new InMemoryContactsRepository();
    sut = new ContactRegisterUseCase(contactsRepository);
  });

  it("should be able to register a contact", async () => {
    const contact = await sut.execute({
      name: "John Doe",
      phone: "1234567890",
    });

    expect(contact.id).toEqual(expect.any(String));
  });
});
