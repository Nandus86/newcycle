import type {
  QuotePayload,
  QuotesWithRelation,
} from "@/repositories/quotes-repository.ts";

export function transformQuotePayload(quote: QuotesWithRelation): QuotePayload {
  return {
    ...quote,
    contact: quote.contact
      ? {
          id: quote.contact.id,
          name: quote.contact.name,
          phone: quote.contact.phone,
          email: quote.contact.email,
          address: quote.contact.address,
          createdAt: quote.contact.createdAt,
          updatedAt: quote.contact.updatedAt,
        }
      : null,
    items: quote.items.map((item) => ({
      id: item.id,
      product: item.product
        ? {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
          }
        : undefined,
      quantity: item.quantity,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
  };
}
