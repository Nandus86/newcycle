import {
  Prisma,
  type Quote,
  CotationStatus,
  type QuoteItem,
  type Contact,
  type Product,
} from "@prisma/client";
import type { QuotesRepository, QuotePayload } from "../quotes-repository.ts";

function genId() {
  return `quote_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function genItemId() {
  return `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export class InMemoryQuotesRepository implements QuotesRepository {
  public quotes: Quote[] = [];
  public quoteItems: QuoteItem[] = [];
  public contacts: Contact[] = [];
  public products: Product[] = [];

  // Método para adicionar contatos de teste
  addContact(contact: Contact): void {
    this.contacts.push(contact);
  }

  // Método para adicionar produtos de teste
  addProduct(product: Product): void {
    this.products.push(product);
  }

  async create(data: Prisma.QuoteCreateInput): Promise<Quote> {
    // Validar se o relacionamento com contact é fornecido
    if (
      !data.contact ||
      typeof data.contact !== "object" ||
      !data.contact.connect?.id
    ) {
      throw new Error("Contact connection is required");
    }

    const contactId = data.contact.connect.id;
    const now = new Date();

    const quote: Quote = {
      id: data.id ?? genId(),
      contactId,
      status: data.status ?? CotationStatus.PENDING,
      notes: data.notes ?? null,
      createdAt: data.createdAt ? new Date(data.createdAt) : now,
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : now,
    };

    this.quotes.push(quote);

    // Processar items se fornecidos
    if (
      data.items &&
      "create" in data.items &&
      Array.isArray(data.items.create)
    ) {
      for (const itemData of data.items.create) {
        // Extrair productId do relacionamento ou campo direto
        let productId: string | undefined;
        let quantity = 0;

        if (typeof itemData === "object" && itemData !== null) {
          if (
            "product" in itemData &&
            typeof itemData.product === "object" &&
            itemData.product !== null &&
            "connect" in itemData.product &&
            itemData.product.connect &&
            "id" in itemData.product.connect
          ) {
            productId = itemData.product.connect.id;
          } else if (
            "productId" in itemData &&
            typeof itemData.productId === "string"
          ) {
            productId = itemData.productId;
          }

          if ("quantity" in itemData && typeof itemData.quantity === "number") {
            quantity = itemData.quantity;
          }
        }

        if (!productId) {
          throw new Error("Product connection is required for quote item");
        }

        const quoteItem: QuoteItem = {
          id: genItemId(),
          quoteId: quote.id,
          productId,
          quantity,
          createdAt: now,
          updatedAt: now,
        };
        this.quoteItems.push(quoteItem);
      }
    }

    return quote;
  }

  async update(id: string, data: Prisma.QuoteUpdateInput): Promise<Quote> {
    const index = this.quotes.findIndex((q) => q.id === id);
    if (index === -1) throw new Error("Quote not found");

    const existing = this.quotes[index];

    // Tratar contact connection se fornecido
    let contactId = existing.contactId;
    if (
      data.contact &&
      typeof data.contact === "object" &&
      data.contact.connect?.id
    ) {
      contactId = data.contact.connect.id;
    }

    // Tratamento seguro dos campos com tipos complexos do Prisma
    let updatedAt = new Date();
    if (data.updatedAt) {
      if (data.updatedAt instanceof Date) {
        updatedAt = data.updatedAt;
      } else if (typeof data.updatedAt === "string") {
        updatedAt = new Date(data.updatedAt);
      } else if (
        typeof data.updatedAt === "object" &&
        data.updatedAt !== null &&
        "set" in data.updatedAt
      ) {
        const setValue = data.updatedAt.set;
        if (setValue instanceof Date) {
          updatedAt = setValue;
        } else if (typeof setValue === "string") {
          updatedAt = new Date(setValue);
        }
      }
    }

    // Tratar status se fornecido
    let status = existing.status;
    if (data.status !== undefined) {
      if (
        typeof data.status === "string" &&
        Object.values(CotationStatus).includes(data.status as CotationStatus)
      ) {
        status = data.status as CotationStatus;
      } else if (
        typeof data.status === "object" &&
        data.status !== null &&
        "set" in data.status
      ) {
        const setValue = data.status.set;
        if (
          typeof setValue === "string" &&
          Object.values(CotationStatus).includes(setValue as CotationStatus)
        ) {
          status = setValue as CotationStatus;
        }
      }
    }

    // Tratar notes se fornecido
    let notes = existing.notes;
    if (data.notes !== undefined) {
      if (typeof data.notes === "string" || data.notes === null) {
        notes = data.notes;
      } else if (
        typeof data.notes === "object" &&
        data.notes !== null &&
        "set" in data.notes
      ) {
        const setValue = data.notes.set;
        if (typeof setValue === "string" || setValue === null) {
          notes = setValue;
        }
      }
    }

    const updated: Quote = {
      ...existing,
      contactId,
      status,
      notes,
      updatedAt,
    };

    this.quotes[index] = updated;

    // Processar items se fornecidos
    if (data.items) {
      if ("deleteMany" in data.items) {
        // Remover todos os items do quote
        this.quoteItems = this.quoteItems.filter((item) => item.quoteId !== id);
      }

      if ("create" in data.items && Array.isArray(data.items.create)) {
        // Adicionar novos items
        const now = new Date();
        for (const itemData of data.items.create) {
          // Extrair productId do relacionamento ou campo direto
          let productId: string | undefined;
          let quantity = 0;

          if (typeof itemData === "object" && itemData !== null) {
            if (
              "product" in itemData &&
              typeof itemData.product === "object" &&
              itemData.product !== null &&
              "connect" in itemData.product &&
              itemData.product.connect &&
              "id" in itemData.product.connect
            ) {
              productId = itemData.product.connect.id;
            } else if (
              "productId" in itemData &&
              typeof itemData.productId === "string"
            ) {
              productId = itemData.productId;
            }

            if (
              "quantity" in itemData &&
              typeof itemData.quantity === "number"
            ) {
              quantity = itemData.quantity;
            }
          }

          if (!productId) {
            throw new Error("Product connection is required for quote item");
          }

          const quoteItem: QuoteItem = {
            id: genItemId(),
            quoteId: id,
            productId,
            quantity,
            createdAt: now,
            updatedAt: now,
          };
          this.quoteItems.push(quoteItem);
        }
      }
    }

    return updated;
  }

  async findMany(
    where?: Prisma.QuoteWhereInput,
    orderBy?: Prisma.QuoteOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<QuotePayload[]> {
    let rows = [...this.quotes];

    // Aplicar filtros (mantendo a lógica existente)
    if (where) {
      rows = rows.filter((quote) => {
        let matches = true;

        // Filtro por contactId
        if (where.contactId !== undefined) {
          if (typeof where.contactId === "string") {
            matches = matches && quote.contactId === where.contactId;
          } else if (where.contactId && typeof where.contactId === "object") {
            if ("equals" in where.contactId && where.contactId.equals) {
              matches =
                matches && quote.contactId === String(where.contactId.equals);
            }
            if ("in" in where.contactId && Array.isArray(where.contactId.in)) {
              const validStrings = where.contactId.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(quote.contactId);
            }
          }
        }

        // Filtro por status
        if (where.status !== undefined) {
          if (typeof where.status === "string") {
            matches = matches && quote.status === where.status;
          } else if (where.status && typeof where.status === "object") {
            if ("equals" in where.status && where.status.equals) {
              matches = matches && quote.status === where.status.equals;
            }
            if ("in" in where.status && Array.isArray(where.status.in)) {
              const validStatuses = where.status.in.filter(
                (item): item is CotationStatus =>
                  typeof item === "string" &&
                  Object.values(CotationStatus).includes(
                    item as CotationStatus,
                  ),
              );
              matches = matches && validStatuses.includes(quote.status);
            }
          }
        }

        // Filtro por notes
        if (where.notes !== undefined) {
          if (typeof where.notes === "string") {
            matches = matches && quote.notes === where.notes;
          } else if (where.notes === null) {
            matches = matches && quote.notes === null;
          } else if (where.notes && typeof where.notes === "object") {
            if ("equals" in where.notes && where.notes.equals !== undefined) {
              matches = matches && quote.notes === where.notes.equals;
            }
            if (
              "contains" in where.notes &&
              where.notes.contains &&
              quote.notes
            ) {
              matches =
                matches && quote.notes.includes(String(where.notes.contains));
            }
            if ("isNull" in where.notes) {
              matches =
                matches &&
                (where.notes.isNull
                  ? quote.notes === null
                  : quote.notes !== null);
            }
          }
        }

        // Filtro por id
        if (where.id !== undefined) {
          if (typeof where.id === "string") {
            matches = matches && quote.id === where.id;
          } else if (where.id && typeof where.id === "object") {
            if ("equals" in where.id && where.id.equals) {
              matches = matches && quote.id === String(where.id.equals);
            }
            if ("in" in where.id && Array.isArray(where.id.in)) {
              const validStrings = where.id.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(quote.id);
            }
          }
        }

        // Filtro por createdAt
        if (
          where.createdAt !== undefined &&
          where.createdAt &&
          typeof where.createdAt === "object"
        ) {
          if ("gte" in where.createdAt && where.createdAt.gte) {
            const gteValue = where.createdAt.gte;
            if (gteValue instanceof Date) {
              matches = matches && quote.createdAt >= gteValue;
            } else if (typeof gteValue === "string") {
              const compareDate = new Date(gteValue);
              matches = matches && quote.createdAt >= compareDate;
            }
          }
          if ("lte" in where.createdAt && where.createdAt.lte) {
            const lteValue = where.createdAt.lte;
            if (lteValue instanceof Date) {
              matches = matches && quote.createdAt <= lteValue;
            } else if (typeof lteValue === "string") {
              const compareDate = new Date(lteValue);
              matches = matches && quote.createdAt <= compareDate;
            }
          }
          if ("gt" in where.createdAt && where.createdAt.gt) {
            const gtValue = where.createdAt.gt;
            if (gtValue instanceof Date) {
              matches = matches && quote.createdAt > gtValue;
            } else if (typeof gtValue === "string") {
              const compareDate = new Date(gtValue);
              matches = matches && quote.createdAt > compareDate;
            }
          }
          if ("lt" in where.createdAt && where.createdAt.lt) {
            const ltValue = where.createdAt.lt;
            if (ltValue instanceof Date) {
              matches = matches && quote.createdAt < ltValue;
            } else if (typeof ltValue === "string") {
              const compareDate = new Date(ltValue);
              matches = matches && quote.createdAt < compareDate;
            }
          }
        }

        return matches;
      });
    }

    // Aplicar ordenação (mantendo a lógica existente)
    if (orderBy) {
      rows.sort((a, b) => {
        if (orderBy.createdAt) {
          const direction = orderBy.createdAt === "asc" ? 1 : -1;
          return (a.createdAt.getTime() - b.createdAt.getTime()) * direction;
        }

        if (orderBy.updatedAt) {
          const direction = orderBy.updatedAt === "asc" ? 1 : -1;
          return (a.updatedAt.getTime() - b.updatedAt.getTime()) * direction;
        }

        if (orderBy.status) {
          const direction = orderBy.status === "asc" ? 1 : -1;
          return a.status.localeCompare(b.status) * direction;
        }

        if (orderBy.notes) {
          const direction = orderBy.notes === "asc" ? 1 : -1;
          const aValue = a.notes || "";
          const bValue = b.notes || "";
          return aValue.localeCompare(bValue) * direction;
        }

        return 0;
      });
    }

    // Aplicar paginação
    if (typeof skip === "number" && skip > 0) {
      rows = rows.slice(skip);
    }

    if (typeof take === "number" && take > 0) {
      rows = rows.slice(0, take);
    }

    // Transformar em QuotePayload
    return rows.map((quote) => this.buildQuotePayload(quote));
  }

  async findById(id: string): Promise<QuotePayload | null> {
    const quote = this.quotes.find((q) => q.id === id);
    if (!quote) return null;

    return this.buildQuotePayload(quote);
  }

  async count(where?: Prisma.QuoteWhereInput): Promise<number> {
    let rows = [...this.quotes];

    // Aplicar a mesma lógica de filtro do findMany
    if (where) {
      rows = rows.filter((quote) => {
        let matches = true;

        // Filtro por contactId
        if (where.contactId !== undefined) {
          if (typeof where.contactId === "string") {
            matches = matches && quote.contactId === where.contactId;
          } else if (where.contactId && typeof where.contactId === "object") {
            if ("equals" in where.contactId && where.contactId.equals) {
              matches =
                matches && quote.contactId === String(where.contactId.equals);
            }
            if ("in" in where.contactId && Array.isArray(where.contactId.in)) {
              const validStrings = where.contactId.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(quote.contactId);
            }
          }
        }

        // Filtro por status
        if (where.status !== undefined) {
          if (typeof where.status === "string") {
            matches = matches && quote.status === where.status;
          } else if (where.status && typeof where.status === "object") {
            if ("equals" in where.status && where.status.equals) {
              matches = matches && quote.status === where.status.equals;
            }
            if ("in" in where.status && Array.isArray(where.status.in)) {
              const validStatuses = where.status.in.filter(
                (item): item is CotationStatus =>
                  typeof item === "string" &&
                  Object.values(CotationStatus).includes(
                    item as CotationStatus,
                  ),
              );
              matches = matches && validStatuses.includes(quote.status);
            }
          }
        }

        // Filtro por notes
        if (where.notes !== undefined) {
          if (typeof where.notes === "string") {
            matches = matches && quote.notes === where.notes;
          } else if (where.notes === null) {
            matches = matches && quote.notes === null;
          } else if (where.notes && typeof where.notes === "object") {
            if ("equals" in where.notes && where.notes.equals !== undefined) {
              matches = matches && quote.notes === where.notes.equals;
            }
            if (
              "contains" in where.notes &&
              where.notes.contains &&
              quote.notes
            ) {
              matches =
                matches && quote.notes.includes(String(where.notes.contains));
            }
            if ("isNull" in where.notes) {
              matches =
                matches &&
                (where.notes.isNull
                  ? quote.notes === null
                  : quote.notes !== null);
            }
          }
        }

        // Filtro por id
        if (where.id !== undefined) {
          if (typeof where.id === "string") {
            matches = matches && quote.id === where.id;
          } else if (where.id && typeof where.id === "object") {
            if ("equals" in where.id && where.id.equals) {
              matches = matches && quote.id === String(where.id.equals);
            }
            if ("in" in where.id && Array.isArray(where.id.in)) {
              const validStrings = where.id.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(quote.id);
            }
          }
        }

        return matches;
      });
    }

    return rows.length;
  }

  async delete(id: string): Promise<void> {
    const index = this.quotes.findIndex((q) => q.id === id);
    if (index === -1) throw new Error("Quote not found");

    // Remover o quote
    this.quotes.splice(index, 1);

    // Remover todos os items relacionados (cascade delete)
    this.quoteItems = this.quoteItems.filter((item) => item.quoteId !== id);
  }

  // Método privado para construir o QuotePayload
  private buildQuotePayload(quote: Quote): QuotePayload {
    // Buscar contact
    const contact = this.contacts.find((c) => c.id === quote.contactId);

    // Buscar items do quote
    const quoteItems = this.quoteItems.filter(
      (item) => item.quoteId === quote.id,
    );

    // Construir items com produtos
    const items = quoteItems.map((item) => {
      const product = this.products.find((p) => p.id === item.productId);

      return {
        id: item.id,
        quantity: item.quantity,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        product: product
          ? {
              id: product.id,
              name: product.name,
              slug: product.slug,
            }
          : undefined,
      };
    });

    return {
      ...quote,
      contact: contact
        ? {
            id: contact.id,
            name: contact.name,
            phone: contact.phone,
            email: contact.email,
            address: contact.address,
            createdAt: contact.createdAt,
            updatedAt: contact.updatedAt,
          }
        : null,
      items,
    };
  }

  // Métodos auxiliares para teste
  getQuoteItems(quoteId: string): QuoteItem[] {
    return this.quoteItems.filter((item) => item.quoteId === quoteId);
  }

  clearAll(): void {
    this.quotes = [];
    this.quoteItems = [];
    this.contacts = [];
    this.products = [];
  }
}
