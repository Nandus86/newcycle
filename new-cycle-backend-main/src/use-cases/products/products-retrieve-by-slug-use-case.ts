import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type {
  ProductPayload,
  ProductsRepository,
} from "@/repositories/products-repository.ts";

export class ProductRetrieveBySlugUseCase {
  constructor(private productRepository: ProductsRepository) {}

  async execute(slug: string): Promise<ProductPayload> {
    const product = await this.productRepository.findBySlug(slug);

    if (!product) {
      throw new ResourceNotFoundError();
    }

    return product;
  }
}
