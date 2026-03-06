import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";

describe("Contacts Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a contact", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .get(`/api/contacts/${contact.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.contact.id).toEqual(contact.id);
    expect(response.body.contact.name).toEqual(contact.name);
    expect(response.body.contact.phone).toEqual(contact.phone);
  });
});
