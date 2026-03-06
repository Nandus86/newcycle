import { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { makeProductSpecificationListUseCase } from "@/use-cases/factories/product-specifications/make-product-specification-list-use-case.ts";

export async function productSpecificationsListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const searchParamsSchema = z.object({
    productId: z.string().optional(),
    orderByKey: z.enum(["asc", "desc"]).optional(),
    orderByOrder: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const {
      productId,
      orderByKey,
      orderByOrder,
      orderByCreatedAt,
      take,
      skip,
    } = searchParamsSchema.parse(req.query);

    const productSpecificationsListUseCase =
      makeProductSpecificationListUseCase();

    const { productSpecifications, total } =
      await productSpecificationsListUseCase.execute(
        {
          productId,
        },
        {
          order: orderByOrder,
          key: orderByKey,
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
      productSpecifications,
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
