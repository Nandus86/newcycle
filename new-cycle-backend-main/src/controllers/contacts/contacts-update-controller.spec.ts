import { app } from "@/app.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Contacts Update Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a contact", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();

    const contact = await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .put(`/api/contacts/${contact.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Contact 2",
        phone: "1234567890",
      });

    expect(response.status).toBe(200);
    expect(response.body.contact.name).toBe("Contact 2");
    expect(response.body.contact.phone).toBe("1234567890");
    expect(response.body.contact.id).toBe(contact.id);
    expect(response.body.contact.createdAt).toBeDefined();
    expect(response.body.contact.updatedAt).toBeDefined();
  });
});
