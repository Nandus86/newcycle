import { app } from "@/app.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";

describe("Contacts List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list contacts", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();

    await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .get("/api/contacts")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.contacts).toHaveLength(2);
  });
});
