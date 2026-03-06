import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeQuoteRegisterUseCase } from "@/use-cases/factories/quotes/make-quote-register-use-case.ts";
import { getCotationStatus } from "@/utils/get-cotation-status.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import z, { ZodError } from "zod";

export async function quotesRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const quotesRegisterBodySchema = z.object({
    contactId: z.uuid(),
    status: z
      .enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"])
      .default("PENDING"),
    notes: z.string().optional(),
    items: z
      .array(
        z.object({
          productId: z.uuid(),
          quantity: z.number().int().positive(),
        }),
      )
      .default([]),
  });

  try {
    const data = quotesRegisterBodySchema.parse(req.body);

    const quotesRegisterUseCase = makeQuoteRegisterUseCase();

    const quote = await quotesRegisterUseCase.execute({
      ...data,
      status: getCotationStatus(data.status),
    });

    return res.status(201).send({
      quote,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    throw error;
  }
}
