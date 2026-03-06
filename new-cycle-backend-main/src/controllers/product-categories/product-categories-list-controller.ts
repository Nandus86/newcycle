import { FastifyReply, FastifyRequest } from "fastify";
import { makeProductCategoryListUseCase } from "@/use-cases/factories/product-categories/make-product-category-list-use-case.ts";
import { z, ZodError } from "zod";

export async function productCategoriesListController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const searchParamsSchema = z.object({
    name: z.string().optional(),
    orderByName: z.enum(["asc", "desc"]).optional(),
    orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
    take: z.coerce.number().optional(),
    skip: z.coerce.number().optional(),
  });

  try {
    const { name, orderByName, orderByCreatedAt, take, skip } =
      searchParamsSchema.parse(req.query);

    const productCategoriesListUseCase = makeProductCategoryListUseCase();

    const { productCategories, total } =
      await productCategoriesListUseCase.execute(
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
      productCategories,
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
