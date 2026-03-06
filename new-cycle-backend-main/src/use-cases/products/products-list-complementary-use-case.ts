import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type {
  ProductPayload,
  ProductsRepository,
} from "@/repositories/products-repository.ts";
import { Prisma, Status } from "@prisma/client";

interface ListComplementaryFilters {
  status?: Status;
  isFeatured?: boolean;
}

interface ProductListComplementaryUseCaseRequest {
  productId: string;
  filters?: ListComplementaryFilters;
  orderBy?: Prisma.ProductOrderByWithRelationInput;
  take?: number;
  skip?: number;
}

interface ProductListComplementaryUseCaseResponse {
  products: ProductPayload[];
  total: number;
}

export class ProductListComplementaryUseCase {
  constructor(private productsRepository: ProductsRepository) {}

  async execute({
    productId,
    filters,
    orderBy,
    take = 10,
    skip = 0,
  }: ProductListComplementaryUseCaseRequest): Promise<ProductListComplementaryUseCaseResponse> {
    const normalizedTake = Math.max(take, 1);
    const normalizedSkip = Math.max(skip, 0);
    const target = normalizedTake + normalizedSkip;

    const baseProduct = await this.productsRepository.findById(productId);

    if (!baseProduct) {
      throw new ResourceNotFoundError();
    }

    const baseWhere: Prisma.ProductWhereInput = {
      status: filters?.status,
      isFeatured: filters?.isFeatured,
      id: {
        not: productId,
      },
    };

    const categoryWhere = baseProduct.categoryId
      ? {
          ...baseWhere,
          categoryId: baseProduct.categoryId,
        }
      : undefined;

    const excludeIds = new Set<string>([productId]);
    const categoryProducts: ProductPayload[] = [];

    if (categoryWhere && target > 0) {
      const categoryResults = await this.productsRepository.findMany(
        categoryWhere,
        orderBy,
        target,
      );

      for (const product of categoryResults) {
        if (excludeIds.has(product.id)) {
          continue;
        }

        categoryProducts.push(product);
        excludeIds.add(product.id);

        if (categoryProducts.length === target) {
          break;
        }
      }
    }

    const candidates: ProductPayload[] = [...categoryProducts];
    const missingCount = Math.max(target - candidates.length, 0);

    if (missingCount > 0) {
      const fallbackTake = missingCount + excludeIds.size;
      const fallbackResults = await this.productsRepository.findMany(
        baseWhere,
        orderBy,
        fallbackTake,
      );

      for (const product of fallbackResults) {
        if (excludeIds.has(product.id)) {
          continue;
        }

        candidates.push(product);
        excludeIds.add(product.id);

        if (candidates.length === target) {
          break;
        }
      }
    }

    const products = candidates.slice(
      normalizedSkip,
      normalizedSkip + normalizedTake,
    );
    const total = await this.productsRepository.count(baseWhere);

    return {
      products,
      total,
    };
  }
}
