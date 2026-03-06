import type { ProductSpecificationsRepository } from "@/repositories/product-specifications-repository.ts";
import type { ProductsRepository } from "@/repositories/products-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export interface ProductSpecificationRegisterInput {
  key: string;
  value: string;
  productId: string;
  order?: number;
}

export class ProductSpecificationRegisterUseCase {
  constructor(
    private productSpecificationRepository: ProductSpecificationsRepository,
    private productsRepository: ProductsRepository,
  ) {}

  async execute(data: ProductSpecificationRegisterInput) {
    const product = await this.productsRepository.findById(data.productId);

    if (!product) {
      throw new ResourceNotFoundError();
    }

    const productSpecification =
      await this.productSpecificationRepository.create({
        key: data.key,
        value: data.value,
        order: data.order ?? 0,
        product: {
          connect: { id: data.productId },
        },
      });

    return productSpecification;
  }
}
