import { makeQuoteListUseCase } from "@/use-cases/factories/quotes/make-quote-list-use-case.ts";
import { getCotationStatus } from "@/utils/get-cotation-status.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function quotesListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const quotesListQuerySchema = z.object({
    contactId: z.uuid().optional(),
    status: z
      .enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"])
      .optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const { contactId, status, orderByCreatedAt, take, skip } =
      quotesListQuerySchema.parse(req.query);

    const quotesListUseCase = makeQuoteListUseCase();

    const { quotes, total } = await quotesListUseCase.execute(
      {
        contactId: {
          equals: contactId,
        },
        status: {
          equals: status ? getCotationStatus(status) : undefined,
        },
      },
      {
        createdAt: orderByCreatedAt,
      },
      take,
      skip,
    );

    // Calcula metadados de paginação
    const pageSize = take || 10;
    const page = Math.floor((skip || 0) / pageSize) + 1;
    const totalPages = Math.ceil(total / pageSize);

    return res.status(200).send({
      quotes,
      pagination: {
        total,
        page,
        pageSize,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    throw error;
  }
}
