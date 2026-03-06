import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { SlugConflictError } from "@/use-cases/errors/slug-conflict-error.ts";
import { makeProductRegisterUseCase } from "@/use-cases/factories/products/make-products-register-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import slugify from "slugify";
import { z, ZodError } from "zod";

export async function productsRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const productsRegisterSchema = z.object({
    name: z.string().min(1).trim(),
    slug: z.string().min(1).trim(),
    description: z.string().min(1).trim(),
    shortDescription: z.string().min(1).trim(),
    status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
    isFeatured: z.boolean().default(false),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    categoryId: z.uuid().optional(),
    featuredImageId: z.uuid().optional(),
    videoId: z.uuid().optional(),
    galleryIds: z.array(z.uuid()).default([]),
    specifications: z
      .array(
        z.object({
          key: z.string().min(1).trim(),
          value: z.string().min(1).trim(),
        }),
      )
      .default([]),
  });

  try {
    const data = productsRegisterSchema.parse(req.body);

    const registerUseCase = makeProductRegisterUseCase();

    const parsedSlug = slugify.default(data.slug, {
      lower: true,
      strict: true,
      trim: true,
    });

    const product = await registerUseCase.execute({
      ...data,
      slug: parsedSlug,
    });

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "product",
      resourceId: product.id,
    });

    return res.status(201).send({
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
