import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { afterAll, beforeAll, expect, it, describe } from "vitest";

describe("Users Profile Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to get user profile", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get("/api/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.id).toEqual(expect.any(String));
  });
});
