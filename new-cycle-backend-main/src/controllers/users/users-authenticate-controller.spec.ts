import { app } from "@/app.ts";
import { env } from "@/config/env.ts";
import request from "supertest";
import { afterAll, beforeAll, describe, it, expect } from "vitest";

describe("Users Authenticate Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to authenticate a user", async () => {
    const adminEmail = env.ADMIN_EMAIL;
    const adminPassword = env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error("Admin email or password is not set");
    }

    const response = await request(app.server)
      .post("/api/sessions")
      .set("Authorization", `Bearer ${env.SERVER_TOKEN}`)
      .send({
        email: adminEmail,
        password: adminPassword,
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
  });
});
