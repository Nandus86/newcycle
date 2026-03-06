import { app } from "@/app.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "@/config/prisma.ts";
import { env } from "@/config/env.ts";

describe("Products List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  beforeEach(async () => {
    await prisma.$executeRawUnsafe(`
      TRUNCATE TABLE "medias","products","product_categories"
      RESTART IDENTITY CASCADE;
    `);
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list all products", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Product 1",
      slug: "product-list-1",
      description: "Description 1",
      shortDescription: "Short 1",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Product 2",
      slug: "product-list-2",
      description: "Description 2",
      shortDescription: "Short 2",
      status: "DRAFT",
      isFeatured: true,
    });

    const response = await request(app.server)
      .get("/api/products")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(2);
    expect(response.body.products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Product 1" }),
        expect.objectContaining({ name: "Product 2" }),
      ]),
    );
  });

  it("should be able to filter products by name", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Laptop Dell",
      slug: "laptop-dell-search",
      description: "Dell laptop description",
      shortDescription: "Dell laptop",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Desktop HP",
      slug: "desktop-hp-search",
      description: "HP desktop description",
      shortDescription: "HP desktop",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ name: "Laptop" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(1);
    expect(response.body.products[0].name).toBe("Laptop Dell");
  });

  it("should be able to filter products by status", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Published Product",
      slug: "published-product-filter",
      description: "Published description",
      shortDescription: "Published",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Draft Product",
      slug: "draft-product-filter",
      description: "Draft description",
      shortDescription: "Draft",
      status: "DRAFT",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ status: "PUBLISHED" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Published Product",
          status: "PUBLISHED",
        }),
      ]),
    );
    expect(response.body.products).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Draft Product" }),
      ]),
    );
  });

  it("should be able to filter products by featured status", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Featured Product",
      slug: "featured-product-filter",
      description: "Featured description",
      shortDescription: "Featured",
      status: "PUBLISHED",
      isFeatured: true,
    });

    await productsRepository.create({
      name: "Regular Product",
      slug: "regular-product-filter",
      description: "Regular description",
      shortDescription: "Regular",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ isFeatured: true })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Featured Product",
          isFeatured: true,
        }),
      ]),
    );
    expect(response.body.products).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Regular Product" }),
      ]),
    );
  });

  it("should be able to filter products by category", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const electronicsCategory = await categoriesRepository.create({
      name: "Electronics",
      slug: "electronics-list",
    });

    const clothingCategory = await categoriesRepository.create({
      name: "Clothing",
      slug: "clothing-list",
    });

    await productsRepository.create({
      name: "Smartphone",
      slug: "smartphone-category-filter",
      description: "Smartphone description",
      shortDescription: "Smartphone",
      status: "PUBLISHED",
      isFeatured: false,
      category: {
        connect: { id: electronicsCategory.id },
      },
    });

    await productsRepository.create({
      name: "T-Shirt",
      slug: "tshirt-category-filter",
      description: "T-Shirt description",
      shortDescription: "T-Shirt",
      status: "PUBLISHED",
      isFeatured: false,
      category: {
        connect: { id: clothingCategory.id },
      },
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ categoryId: electronicsCategory.id })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(1);
    expect(response.body.products[0].name).toBe("Smartphone");
    expect(response.body.products[0].categoryId).toBe(electronicsCategory.id);
  });

  it("should be able to sort products by name ascending", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Zebra Product",
      slug: "zebra-sort",
      description: "Zebra description",
      shortDescription: "Zebra",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Apple Product",
      slug: "apple-sort",
      description: "Apple description",
      shortDescription: "Apple",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Mango Product",
      slug: "mango-sort",
      description: "Mango description",
      shortDescription: "Mango",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ orderByName: "asc" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products[0].name).toBe("Apple Product");
    expect(response.body.products[1].name).toBe("Mango Product");
    expect(response.body.products[2].name).toBe("Zebra Product");
  });

  it("should be able to sort products by name descending", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Alpha Product",
      slug: "alpha-sort-desc",
      description: "Alpha description",
      shortDescription: "Alpha",
      status: "PUBLISHED",
      isFeatured: false,
    });

    await productsRepository.create({
      name: "Beta Product",
      slug: "beta-sort-desc",
      description: "Beta description",
      shortDescription: "Beta",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ orderByName: "desc" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products[0].name).toBe("Beta Product");
    expect(response.body.products[1].name).toBe("Alpha Product");
  });

  it("should be able to sort products by creation date", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    const firstProduct = await productsRepository.create({
      name: "First Created",
      slug: "first-created-sort",
      description: "First description",
      shortDescription: "First",
      status: "PUBLISHED",
      isFeatured: false,
    });

    // Small delay to ensure different timestamps
    await new Promise((resolve) => setTimeout(resolve, 10));

    const secondProduct = await productsRepository.create({
      name: "Second Created",
      slug: "second-created-sort",
      description: "Second description",
      shortDescription: "Second",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ orderByCreatedAt: "desc" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products[0].id).toBe(secondProduct.id);
    expect(response.body.products[1].id).toBe(firstProduct.id);
  });

  it("should be able to paginate products with take and skip", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    // Create 5 products for pagination test
    for (let i = 1; i <= 5; i++) {
      await productsRepository.create({
        name: `Product Page ${i}`,
        slug: `product-page-${i}`,
        description: `Description ${i}`,
        shortDescription: `Short ${i}`,
        status: "PUBLISHED",
        isFeatured: false,
      });
    }

    // Get second page (skip 2, take 2)
    const response = await request(app.server)
      .get("/api/products")
      .query({
        skip: 2,
        take: 2,
        orderByName: "asc", // Order to ensure consistent results
      })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(2);
    expect(response.body.products[0].name).toBe("Product Page 3");
    expect(response.body.products[1].name).toBe("Product Page 4");
  });

  it("should be able to combine multiple filters", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();
    const categoriesRepository = new PrismaProductCategoriesRepository();

    const techCategory = await categoriesRepository.create({
      name: "Technology",
      slug: "technology-combined",
    });

    await productsRepository.create({
      name: "Premium Laptop",
      slug: "premium-laptop-combined",
      description: "Premium laptop description",
      shortDescription: "Premium laptop",
      status: "PUBLISHED",
      isFeatured: true,
      category: {
        connect: { id: techCategory.id },
      },
    });

    await productsRepository.create({
      name: "Basic Laptop",
      slug: "basic-laptop-combined",
      description: "Basic laptop description",
      shortDescription: "Basic laptop",
      status: "PUBLISHED",
      isFeatured: false,
      category: {
        connect: { id: techCategory.id },
      },
    });

    await productsRepository.create({
      name: "Premium Desktop",
      slug: "premium-desktop-combined",
      description: "Premium desktop description",
      shortDescription: "Premium desktop",
      status: "DRAFT",
      isFeatured: true,
      category: {
        connect: { id: techCategory.id },
      },
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({
        name: "Laptop",
        status: "PUBLISHED",
        isFeatured: true,
        categoryId: techCategory.id,
      })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(1);
    expect(response.body.products[0].name).toBe("Premium Laptop");
  });

  it("should return empty array when no products match filters", async () => {
    const token = env.SERVER_TOKEN;
    const productsRepository = new PrismaProductsRepository();

    await productsRepository.create({
      name: "Existing Product",
      slug: "existing-product-empty",
      description: "Existing description",
      shortDescription: "Existing",
      status: "PUBLISHED",
      isFeatured: false,
    });

    const response = await request(app.server)
      .get("/api/products")
      .query({ name: "NonExistentProduct" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(0);
  });

  it("should handle invalid query parameters", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get("/api/products")
      .query({
        status: "INVALID_STATUS",
        take: "not-a-number",
      })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });
});
