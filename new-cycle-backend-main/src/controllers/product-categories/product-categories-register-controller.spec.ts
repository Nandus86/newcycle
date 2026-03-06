import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Product Categories Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a product category", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/product-categories")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Product Category",
        slug: "product-category",
      });

    expect(response.status).toBe(201);
  });
});
