import { app } from "@/app.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Contacts Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a contact", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .delete(`/api/contacts/${contact.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
  });
});
