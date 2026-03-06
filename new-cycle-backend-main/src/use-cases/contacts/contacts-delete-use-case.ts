import { ContactsRepository } from "@/repositories/contacts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ContactDeleteUseCase {
  constructor(private contactsRepository: ContactsRepository) {}

  async execute(id: string) {
    const contact = await this.contactsRepository.findById(id);

    if (!contact) {
      throw new ResourceNotFoundError();
    }

    await this.contactsRepository.delete(id);
  }
}
