import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, expect, it, describe } from "vitest";
import request from "supertest";
import { hash } from "bcryptjs";
import { PrismaUsersRepository } from "@/repositories/prisma/prisma-users-repository.ts";

describe("Users Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a user", async () => {
    const usersRepository = new PrismaUsersRepository();
    const { token } = await authenticateUser(app);

    const user = await usersRepository.create({
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash: await hash("123456", 10),
    });

    const response = await request(app.server)
      .put(`/api/users/${user.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "John Doe 2",
        email: "john.doe2@example.com",
      });

    expect(response.status).toBe(200);
    expect(response.body.user.name).toBe("John Doe 2");
    expect(response.body.user.email).toBe("john.doe2@example.com");
    expect(response.body.user.passwordHash).toBeUndefined();
  });
});
