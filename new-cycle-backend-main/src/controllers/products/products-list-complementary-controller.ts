import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProductsListComplementaryUseCase } from "@/use-cases/factories/products/make-products-list-complementary-use-case.ts";
import { getStatus } from "@/utils/get-status.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function productsListComplementaryController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const paramsSchema = z.object({
    id: z.string(),
  });

  const querySchema = z.object({
    isFeatured: z
      .union([z.literal("true"), z.literal("false")])
      .transform((value) => value === "true")
      .optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    orderByName: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().min(1).optional(),
    skip: z.coerce.number().min(0).optional(),
  });

  try {
    const { id } = paramsSchema.parse(req.params);
    const { status, isFeatured, orderByName, orderByCreatedAt, take, skip } =
      querySchema.parse(req.query);

    const complementaryListUseCase = makeProductsListComplementaryUseCase();

    const { products, total } = await complementaryListUseCase.execute({
      productId: id,
      filters: {
        status: status ? getStatus(status) : undefined,
        isFeatured,
      },
      orderBy: {
        name: orderByName,
        createdAt: orderByCreatedAt,
      },
      take,
      skip,
    });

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

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    throw error;
  }
}
