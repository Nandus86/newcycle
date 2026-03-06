import request from "supertest";
import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, it, expect } from "vitest";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";

describe("Users Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a new user", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "John Doe",
        email: "john.doe@example.com",
        password: "123456",
      });

    expect(response.status).toBe(201);
  });
});
