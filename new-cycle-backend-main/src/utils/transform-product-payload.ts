import type {
  ProductPayload,
  ProductWithRelations,
} from "@/repositories/products-repository.ts";

export function transformProductToPayload(
  product: ProductWithRelations,
): ProductPayload {
  return {
    ...product,
    category: product.category,
    featuredImage: product.featuredImage,
    video: product.video,
    gallery: product.gallery,
  };
}
