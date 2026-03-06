import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { QuotesRepository } from "@/repositories/quotes-repository.ts";

export class QuoteRetrieveOneUseCase {
  constructor(private quotesRepository: QuotesRepository) {}

  async execute(id: string) {
    const quote = await this.quotesRepository.findById(id);

    if (!quote) {
      throw new ResourceNotFoundError();
    }

    return quote;
  }
}
