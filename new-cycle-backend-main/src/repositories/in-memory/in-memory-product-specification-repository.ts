import { Prisma, type ProductSpecification } from "@prisma/client";
import type { ProductSpecificationsRepository } from "../product-specifications-repository.ts";

function genId() {
  return `ps_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export class InMemoryProductSpecificationsRepository
  implements ProductSpecificationsRepository
{
  public productSpecifications: ProductSpecification[] = [];

  async create(data: Prisma.ProductSpecificationCreateInput) {
    // O Prisma força o uso apenas de relacionamentos quando há FK explícita
    if (
      !data.product ||
      typeof data.product !== "object" ||
      !data.product.connect?.id
    ) {
      throw new Error("Product connection is required");
    }

    const productId = data.product.connect.id;
    const now = new Date();

    const productSpecification: ProductSpecification = {
      id: data.id ?? genId(),
      key: data.key,
      value: data.value,
      order: typeof data.order === "number" ? data.order : 0,
      productId,
      createdAt: data.createdAt ? new Date(data.createdAt) : now,
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : now,
    };

    this.productSpecifications.push(productSpecification);
    return productSpecification;
  }

  async update(id: string, data: Prisma.ProductSpecificationUpdateInput) {
    const index = this.productSpecifications.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Product specification not found");

    const existing = this.productSpecifications[index];

    // Para updates, verificar se está atualizando o produto via relacionamento
    let productId = existing.productId;
    if (
      data.product &&
      typeof data.product === "object" &&
      data.product.connect?.id
    ) {
      productId = data.product.connect.id;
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
        "set" in data.updatedAt
      ) {
        updatedAt = new Date(data.updatedAt.set as string | Date);
      }
    }

    let order = existing.order;
    if (data.order !== undefined) {
      if (typeof data.order === "number") {
        order = data.order;
      } else if (
        typeof data.order === "object" &&
        "set" in data.order &&
        typeof data.order.set === "number"
      ) {
        order = data.order.set;
      }
    }

    const updated: ProductSpecification = {
      ...existing,
      key: data.key !== undefined ? String(data.key) : existing.key,
      value: data.value !== undefined ? String(data.value) : existing.value,
      productId,
      order,
      updatedAt,
    };

    this.productSpecifications[index] = updated;
    return updated;
  }

  async findMany(
    where?: Prisma.ProductSpecificationWhereInput,
    orderBy?: Prisma.ProductSpecificationOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    let rows = [...this.productSpecifications];

    // Aplicar filtros
    if (where) {
      rows = rows.filter((spec) => {
        let matches = true;

        // Filtro por productId
        if (where.productId !== undefined) {
          if (typeof where.productId === "string") {
            matches = matches && spec.productId === where.productId;
          } else if (where.productId && typeof where.productId === "object") {
            if ("equals" in where.productId && where.productId.equals) {
              matches =
                matches && spec.productId === String(where.productId.equals);
            }
            if ("in" in where.productId && Array.isArray(where.productId.in)) {
              const validStrings = where.productId.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.productId);
            }
            if ("not" in where.productId && where.productId.not) {
              matches =
                matches && spec.productId !== String(where.productId.not);
            }
          }
        }

        // Filtro por key
        if (where.key !== undefined) {
          if (typeof where.key === "string") {
            matches = matches && spec.key === where.key;
          } else if (where.key && typeof where.key === "object") {
            if ("equals" in where.key && where.key.equals) {
              matches = matches && spec.key === String(where.key.equals);
            }
            if ("contains" in where.key && where.key.contains) {
              matches =
                matches && spec.key.includes(String(where.key.contains));
            }
            if ("startsWith" in where.key && where.key.startsWith) {
              matches =
                matches && spec.key.startsWith(String(where.key.startsWith));
            }
            if ("in" in where.key && Array.isArray(where.key.in)) {
              const validStrings = where.key.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.key);
            }
          }
        }

        // Filtro por value
        if (where.value !== undefined) {
          if (typeof where.value === "string") {
            matches = matches && spec.value === where.value;
          } else if (where.value && typeof where.value === "object") {
            if ("equals" in where.value && where.value.equals) {
              matches = matches && spec.value === String(where.value.equals);
            }
            if ("contains" in where.value && where.value.contains) {
              matches =
                matches && spec.value.includes(String(where.value.contains));
            }
            if ("in" in where.value && Array.isArray(where.value.in)) {
              const validStrings = where.value.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.value);
            }
          }
        }

        // Filtro por id
        if (where.id !== undefined) {
          if (typeof where.id === "string") {
            matches = matches && spec.id === where.id;
          } else if (where.id && typeof where.id === "object") {
            if ("equals" in where.id && where.id.equals) {
              matches = matches && spec.id === String(where.id.equals);
            }
            if ("in" in where.id && Array.isArray(where.id.in)) {
              const validStrings = where.id.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.id);
            }
          }
        }

        // Filtro por order
        if (where.order !== undefined) {
          if (typeof where.order === "number") {
            matches = matches && spec.order === where.order;
          } else if (where.order && typeof where.order === "object") {
            if ("equals" in where.order && where.order.equals !== undefined) {
              matches =
                matches && spec.order === Number(where.order.equals ?? NaN);
            }
            if ("in" in where.order && Array.isArray(where.order.in)) {
              const validNumbers = where.order.in.filter(
                (item): item is number => typeof item === "number",
              );
              matches = matches && validNumbers.includes(spec.order);
            }
            if ("not" in where.order && where.order.not !== undefined) {
              matches =
                matches && spec.order !== Number(where.order.not ?? NaN);
            }
          }
        }

        return matches;
      });
    }

    // Aplicar ordenação
    if (orderBy) {
      const sortEntries = Object.entries(orderBy).filter(
        (entry): entry is [keyof typeof orderBy, "asc" | "desc"] =>
          entry[1] === "asc" || entry[1] === "desc",
      );

      rows.sort((a, b) => {
        for (const [field, direction] of sortEntries) {
          const multiplier = direction === "asc" ? 1 : -1;

          if (field === "order") {
            const diff = (a.order ?? 0) - (b.order ?? 0);
            if (diff !== 0) return diff * multiplier;
          }

          if (field === "createdAt") {
            const diff = a.createdAt.getTime() - b.createdAt.getTime();
            if (diff !== 0) return diff * multiplier;
          }

          if (field === "updatedAt") {
            const diff = a.updatedAt.getTime() - b.updatedAt.getTime();
            if (diff !== 0) return diff * multiplier;
          }

          if (field === "key") {
            const diff = a.key.localeCompare(b.key);
            if (diff !== 0) return diff * multiplier;
          }

          if (field === "value") {
            const diff = a.value.localeCompare(b.value);
            if (diff !== 0) return diff * multiplier;
          }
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

    return rows;
  }

  async findById(id: string) {
    const item = this.productSpecifications.find((s) => s.id === id);
    return item ?? null;
  }

  async count(where?: Prisma.ProductSpecificationWhereInput): Promise<number> {
    let rows = [...this.productSpecifications];

    // Aplicar a mesma lógica de filtro do findMany
    if (where) {
      rows = rows.filter((spec) => {
        let matches = true;

        // Filtro por productId
        if (where.productId !== undefined) {
          if (typeof where.productId === "string") {
            matches = matches && spec.productId === where.productId;
          } else if (where.productId && typeof where.productId === "object") {
            if ("equals" in where.productId && where.productId.equals) {
              matches =
                matches && spec.productId === String(where.productId.equals);
            }
            if ("in" in where.productId && Array.isArray(where.productId.in)) {
              const validStrings = where.productId.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.productId);
            }
            if ("not" in where.productId && where.productId.not) {
              matches =
                matches && spec.productId !== String(where.productId.not);
            }
          }
        }

        // Filtro por key
        if (where.key !== undefined) {
          if (typeof where.key === "string") {
            matches = matches && spec.key === where.key;
          } else if (where.key && typeof where.key === "object") {
            if ("equals" in where.key && where.key.equals) {
              matches = matches && spec.key === String(where.key.equals);
            }
            if ("contains" in where.key && where.key.contains) {
              matches =
                matches && spec.key.includes(String(where.key.contains));
            }
            if ("startsWith" in where.key && where.key.startsWith) {
              matches =
                matches && spec.key.startsWith(String(where.key.startsWith));
            }
            if ("in" in where.key && Array.isArray(where.key.in)) {
              const validStrings = where.key.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.key);
            }
          }
        }

        // Filtro por value
        if (where.value !== undefined) {
          if (typeof where.value === "string") {
            matches = matches && spec.value === where.value;
          } else if (where.value && typeof where.value === "object") {
            if ("equals" in where.value && where.value.equals) {
              matches = matches && spec.value === String(where.value.equals);
            }
            if ("contains" in where.value && where.value.contains) {
              matches =
                matches && spec.value.includes(String(where.value.contains));
            }
            if ("in" in where.value && Array.isArray(where.value.in)) {
              const validStrings = where.value.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.value);
            }
          }
        }

        // Filtro por id
        if (where.id !== undefined) {
          if (typeof where.id === "string") {
            matches = matches && spec.id === where.id;
          } else if (where.id && typeof where.id === "object") {
            if ("equals" in where.id && where.id.equals) {
              matches = matches && spec.id === String(where.id.equals);
            }
            if ("in" in where.id && Array.isArray(where.id.in)) {
              const validStrings = where.id.in.filter(
                (item): item is string => typeof item === "string",
              );
              matches = matches && validStrings.includes(spec.id);
            }
          }
        }

        // Filtro por order
        if (where.order !== undefined) {
          if (typeof where.order === "number") {
            matches = matches && spec.order === where.order;
          } else if (where.order && typeof where.order === "object") {
            if ("equals" in where.order && where.order.equals !== undefined) {
              matches =
                matches && spec.order === Number(where.order.equals ?? NaN);
            }
            if ("in" in where.order && Array.isArray(where.order.in)) {
              const validNumbers = where.order.in.filter(
                (item): item is number => typeof item === "number",
              );
              matches = matches && validNumbers.includes(spec.order);
            }
            if ("not" in where.order && where.order.not !== undefined) {
              matches =
                matches && spec.order !== Number(where.order.not ?? NaN);
            }
          }
        }

        return matches;
      });
    }

    return rows.length;
  }

  async delete(id: string) {
    const index = this.productSpecifications.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Product specification not found");
    this.productSpecifications.splice(index, 1);
  }
}
