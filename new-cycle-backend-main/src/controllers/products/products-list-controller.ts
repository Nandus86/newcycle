import { makeProductListUseCase } from "@/use-cases/factories/products/make-products-list-use-case.ts";
import { getStatus } from "@/utils/get-status.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import z, { ZodError } from "zod";

export async function productsListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const searchParamsSchema = z.object({
    name: z.string().optional(),
    categoryId: z.string().optional(),
    isFeatured: z
      .union([z.literal("true"), z.literal("false")])
      .transform((val) => val === "true")
      .optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    orderByName: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const {
      name,
      status,
      categoryId,
      isFeatured,
      orderByName,
      orderByCreatedAt,
      take,
      skip,
    } = searchParamsSchema.parse(req.query);

    const productsListUseCase = makeProductListUseCase();

    const { products, total } = await productsListUseCase.execute(
      {
        name: {
          contains: name,
          mode: "insensitive",
        },
        status: {
          equals: status ? getStatus(status) : undefined,
        },
        categoryId,
        isFeatured,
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
      products,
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
