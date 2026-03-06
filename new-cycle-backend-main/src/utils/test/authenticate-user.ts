import { env } from "@/config/env.ts";
import type { FastifyInstance } from "fastify";
import request from "supertest";

export async function authenticateUser(app: FastifyInstance) {
  const adminEmail = env.ADMIN_EMAIL;
  const adminPassword = env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("Admin email or password is not set");
  }

  const authResponse = await request(app.server)
    .post("/api/sessions")
    .set("Authorization", `Bearer ${env.SERVER_TOKEN}`)
    .send({
      email: adminEmail,
      password: adminPassword,
    });

  const { token } = authResponse.body;

  return { token };
}
