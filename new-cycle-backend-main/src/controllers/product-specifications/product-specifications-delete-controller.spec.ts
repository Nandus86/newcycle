import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";

describe("Product Specifications Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a product specification", async () => {
    const { token } = await authenticateUser(app);
    const productsSpecificationRepository =
      new PrismaProductSpecificationRepository();
    const productRepository = new PrismaProductsRepository();

    const product = await productRepository.create({
      name: "product-delete-2",
      slug: "product-delete-2",
      description: "teste",
      shortDescription: "teste",
    });

    const productSpecification = await productsSpecificationRepository.create({
      key: "Width",
      value: "100cm",
      product: {
        connect: product,
      },
    });

    const response = await request(app.server)
      .delete(`/api/product-specifications/${productSpecification.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    const deletedProductSpecification =
      await productsSpecificationRepository.findById(productSpecification.id);
    expect(deletedProductSpecification).toBeNull();
  });

  it("should not be able to delete a product specification with wrong id", async () => {
    const { token } = await authenticateUser(app);
    const wrongId = "84c850eb-bb60-409d-ab87-d99d8e94fa04";

    const response = await request(app.server)
      .delete(`/api/product-specifications/${wrongId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
  });
});
