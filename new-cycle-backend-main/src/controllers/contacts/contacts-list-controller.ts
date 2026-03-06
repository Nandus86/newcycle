import { makeContactListUseCase } from "@/use-cases/factories/contacts/make-contact-list-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function contactsListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const contactsListQuerySchema = z.object({
    name: z.string().optional(),
    orderByName: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const { name, orderByName, orderByCreatedAt, take, skip } =
      contactsListQuerySchema.parse(req.query);

    const contactsListUseCase = makeContactListUseCase();

    const { contacts, total } = await contactsListUseCase.execute(
      {
        name: {
          contains: name,
          mode: "insensitive",
        },
      },
      {
        name: orderByName,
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
      contacts,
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
