import type { ContactsRepository } from "@/repositories/contacts-repository.ts";
import type { QuotesRepository } from "@/repositories/quotes-repository.ts";
import type { ProductsRepository } from "@/repositories/products-repository.ts";
import { type CotationStatus, type Prisma } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

interface QuoteItemInput {
  productId: string;
  quantity: number;
}

interface QuoteUpdateInput {
  contactId?: string;
  status?: CotationStatus;
  notes?: string;
  items?: QuoteItemInput[];
}

export class QuoteUpdateUseCase {
  constructor(
    private quotesRepository: QuotesRepository,
    private contactsRepository: ContactsRepository,
    private productsRepository: ProductsRepository,
  ) {}

  async execute(id: string, data: QuoteUpdateInput) {
    const existingQuote = await this.quotesRepository.findById(id);

    if (!existingQuote) {
      throw new ResourceNotFoundError();
    }

    if (data.contactId && data.contactId !== existingQuote.contactId) {
      const contact = await this.contactsRepository.findById(data.contactId);

      if (!contact) {
        throw new ResourceNotFoundError();
      }
    }

    if (data.items !== undefined && data.items.length > 0) {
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

    const updateData: Prisma.QuoteUpdateInput = {};

    if (data.contactId !== undefined) {
      updateData.contact = {
        connect: { id: data.contactId },
      };
    }

    if (data.status !== undefined) {
      updateData.status = data.status;
    }

    if (data.notes !== undefined) {
      updateData.notes = data.notes || null;
    }

    if (data.items !== undefined) {
      updateData.items = {
        deleteMany: {},
        ...(data.items.length > 0 && {
          create: data.items.map((item) => ({
            product: {
              connect: { id: item.productId },
            },
            quantity: item.quantity,
          })),
        }),
      };
    }

    const updatedQuote = await this.quotesRepository.update(id, updateData);

    return updatedQuote;
  }
}
