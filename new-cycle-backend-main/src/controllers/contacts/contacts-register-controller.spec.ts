import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { env } from "@/config/env.ts";

describe("Contacts Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a contact", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .post("/api/contacts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Contact",
        phone: "1234567890",
      });

    expect(response.status).toBe(201);
  });
});
