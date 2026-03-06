import { app } from "@/app.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import request from "supertest";
import { beforeAll, afterAll, describe, expect, it } from "vitest";

describe("Contacts Export CSV Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to export contacts as CSV", async () => {
    const { token } = await authenticateUser(app);
    const contactsRepository = new PrismaContactsRepository();

    await contactsRepository.create({
      name: "Contact",
      phone: "1234567890",
    });

    const response = await request(app.server)
      .get("/api/contacts/export/csv")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("text/csv; charset=utf-8");
  });
});
