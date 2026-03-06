import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { SlugConflictError } from "@/use-cases/errors/slug-conflict-error.ts";
import { makeProductUpdateUseCase } from "@/use-cases/factories/products/make-products-update-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { registerAuditLog } from "@/utils/audit-log.ts";
import slugify from "slugify";
import { z, ZodError } from "zod";

export async function productsUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productsUpdateParamsSchema = z.object({
    id: z.uuid(),
  });

  const productsUpdateBodySchema = z.object({
    name: z.string().min(1).trim().optional(),
    slug: z.string().min(1).trim().optional(),
    description: z.string().min(1).trim().optional(),
    shortDescription: z.string().min(1).trim().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    isFeatured: z.boolean().optional(),
    metaTitle: z.string().nullable().optional(),
    metaDescription: z.string().nullable().optional(),
    categoryId: z.uuid().nullable().optional(),
    featuredImageId: z.uuid().nullable().optional(),
    videoId: z.uuid().nullable().optional(),
    galleryIds: z.array(z.uuid()).optional(),
    specifications: z
      .array(
        z.object({
          key: z.string().min(1).trim(),
          value: z.string().min(1).trim(),
        }),
      )
      .optional(),
  });

  try {
    const { id } = productsUpdateParamsSchema.parse(req.params);
    const data = productsUpdateBodySchema.parse(req.body);

    const updateUseCase = makeProductUpdateUseCase();

    const processedData = {
      ...data,
      ...(data.slug && {
        slug: slugify.default(data.slug, {
          lower: true,
          strict: true,
          trim: true,
        }),
      }),
    };

    const product = await updateUseCase.execute(id, processedData);

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "product",
      resourceId: product.id,
    });

    return res.status(200).send({
      product,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    if (error instanceof SlugConflictError) {
      return res.status(409).send({ message: error.message });
    }

    throw error;
  }
}
