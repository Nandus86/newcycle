import fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { routes } from "@/routes.ts";
import { ZodError } from "zod";
import { env } from "@/config/env.ts";
import fastifyJwt from "@fastify/jwt";

export const app = fastify();

app.register(cors);
app.register(multipart);
app.register(fastifyJwt, {
  secret: env.JWT_SECRET,
});

app.register(routes, { prefix: "/api" });

app.setErrorHandler((err, _req, res) => {
  if (err instanceof ZodError) {
    return res
      .status(400)
      .send({ error: "Validation error", issues: err.format() });
  }

  const status = err.statusCode ?? 500;

  if (env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(status).send({ error: err.name ?? "Error", message: err.message });
});
