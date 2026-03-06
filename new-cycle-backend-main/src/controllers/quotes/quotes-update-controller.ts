import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeQuoteUpdateUseCase } from "@/use-cases/factories/quotes/make-quote-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function quotesUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const quotesUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const quotesUpdateBodySchema = z.object({
    contactId: z.uuid().optional(),
    status: z
      .enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"])
      .optional(),
    notes: z.string().optional(),
    items: z
      .array(
        z.object({
          productId: z.uuid(),
          quantity: z.number().int().positive(),
        }),
      )
      .optional(),
  });

  try {
    const { id } = quotesUpdateParamsSchema.parse(req.params);

    const data = quotesUpdateBodySchema.parse(req.body);

    const updateUseCase = makeQuoteUpdateUseCase();

    const quote = await updateUseCase.execute(id, data);

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "quote",
      resourceId: quote.id,
    });

    return res.status(200).send({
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
