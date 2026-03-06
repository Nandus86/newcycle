import { app } from "@/app.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { ProductSpecification } from "@prisma/client";
import { env } from "@/config/env.ts";

describe("Product Specifications List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should list specifications filtered by productId", async () => {
    const token = env.SERVER_TOKEN;

    const productsRepo = new PrismaProductsRepository();
    const product = await productsRepo.create({
      name: "Prod List - " + Math.random().toString(36).slice(2),
      slug: "prod-list-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const specsRepo = new PrismaProductSpecificationRepository();

    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Material",
      value: "Aço",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Peso",
      value: "10kg",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Cor",
      value: "Preto",
    });

    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ productId: product.id });

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.productSpecifications)).toBe(true);
    expect(res.body.productSpecifications.length).toBe(3);
    for (const s of res.body.productSpecifications) {
      expect(s).toHaveProperty("id");
      expect(s).toHaveProperty("key");
      expect(s).toHaveProperty("value");
      expect(s).toHaveProperty("productId", product.id);
    }
  });

  it("should order by key asc when orderByKey=asc", async () => {
    const token = env.SERVER_TOKEN;

    const productsRepo = new PrismaProductsRepository();
    const product = await productsRepo.create({
      name: "Prod Order - " + Math.random().toString(36).slice(2),
      slug: "prod-order-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const specsRepo = new PrismaProductSpecificationRepository();
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Zeta",
      value: "3",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Alpha",
      value: "1",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Beta",
      value: "2",
    });

    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ productId: product.id, orderByKey: "asc" });

    expect(res.status).toBe(200);
    const keys = res.body.productSpecifications.map(
      (s: ProductSpecification) => s.key,
    );
    expect(keys).toEqual(["Alpha", "Beta", "Zeta"]);
  });

  it("should order by custom order when orderByOrder is provided", async () => {
    const token = env.SERVER_TOKEN;

    const productsRepo = new PrismaProductsRepository();
    const product = await productsRepo.create({
      name: "Prod Order Field - " + Math.random().toString(36).slice(2),
      slug: "prod-order-field-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const specsRepo = new PrismaProductSpecificationRepository();
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Spec A",
      value: "A",
      order: 2,
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Spec B",
      value: "B",
      order: 1,
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "Spec C",
      value: "C",
      order: 3,
    });

    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ productId: product.id, orderByOrder: "asc" });

    expect(res.status).toBe(200);
    expect(
      res.body.productSpecifications.map((s: ProductSpecification) => s.key),
    ).toEqual(["Spec B", "Spec A", "Spec C"]);
  });

  it("should paginate with take & skip", async () => {
    const token = env.SERVER_TOKEN;

    const productsRepo = new PrismaProductsRepository();
    const product = await productsRepo.create({
      name: "Prod Pag - " + Math.random().toString(36).slice(2),
      slug: "prod-pag-" + Math.random().toString(36).slice(2),
      description: "desc",
      shortDescription: "short",
      status: "DRAFT",
    });

    const specsRepo = new PrismaProductSpecificationRepository();
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "A",
      value: "1",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "B",
      value: "2",
    });
    await specsRepo.create({
      product: {
        connect: product,
      },
      key: "C",
      value: "3",
    });

    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ productId: product.id, orderByKey: "asc", take: 2, skip: 1 });

    expect(res.status).toBe(200);
    const keys = res.body.productSpecifications.map(
      (s: ProductSpecification) => s.key,
    );
    expect(keys).toEqual(["B", "C"]);
  });

  it("should return empty array when product has no specifications", async () => {
    const token = env.SERVER_TOKEN;
    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ productId: "84c850eb-bb60-409d-ab87-d99d8e94fa04" });

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.productSpecifications)).toBe(true);
    expect(res.body.productSpecifications.length).toBe(0);
  });

  it("should return 400 when query params are invalid (e.g., take=abc)", async () => {
    const token = env.SERVER_TOKEN;
    const res = await request(app.server)
      .get(`/api/product-specifications`)
      .set("Authorization", `Bearer ${token}`)
      .query({ take: "abc" });

    expect(res.status).toBe(400);
  });
});
