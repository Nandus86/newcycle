import type { ContactsRepository } from "@/repositories/contacts-repository.ts";
import type { QuotesRepository } from "@/repositories/quotes-repository.ts";
import type { ProductsRepository } from "@/repositories/products-repository.ts";
import { type CotationStatus } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

interface QuoteItemInput {
  productId: string;
  quantity: number;
}

interface QuoteRegisterInput {
  contactId: string;
  status?: CotationStatus;
  notes?: string;
  items?: QuoteItemInput[];
}

export class QuoteRegisterUseCase {
  constructor(
    private quotesRepository: QuotesRepository,
    private contactsRepository: ContactsRepository,
    private productsRepository: ProductsRepository,
  ) {}

  async execute(data: QuoteRegisterInput) {
    const contact = await this.contactsRepository.findById(data.contactId);

    if (!contact) {
      throw new ResourceNotFoundError();
    }

    if (data.items && data.items.length > 0) {
      const productIds = data.items.map((item) => item.productId);
      const uniqueProductIds = [...new Set(productIds)];

      const products = await Promise.all(
        uniqueProductIds.map((productId) =>
          this.productsRepository.findById(productId),
        ),
      );

      const missingProducts = uniqueProductIds.filter(
        (productId, index) => !products[index],
      );

      if (missingProducts.length > 0) {
        throw new ResourceNotFoundError();
      }
    }

    const quote = await this.quotesRepository.create({
      contact: {
        connect: { id: data.contactId },
      },
      notes: data.notes || null,
      status: data.status,
      ...(data.items &&
        data.items.length > 0 && {
          items: {
            create: data.items.map((item) => ({
              product: {
                connect: { id: item.productId },
              },
              quantity: item.quantity,
            })),
          },
        }),
    });

    return quote;
  }
}
