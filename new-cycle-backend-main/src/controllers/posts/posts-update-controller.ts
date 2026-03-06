import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import slugify from "slugify";
import { PostAlreadyExistsError } from "@/use-cases/errors/post-already-exists-error.ts";
import { makePostUpdateUseCase } from "@/use-cases/factories/posts/make-post-update-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function postsUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postParamsSchema = z.object({ id: z.string() });

  const postUpdateSchema = z.object({
    title: z.string(),
    content: z.string(),
    slug: z.string(),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    mediaId: z.uuid().nullable().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    publishedAt: z
      .string()
      .datetime()
      .transform((val) => new Date(val))
      .default(() => new Date()),
  });

  try {
    const { id } = postParamsSchema.parse(req.params);
    const data = postUpdateSchema.parse(req.body);

    const parsedSlug = slugify.default(data.slug, {
      lower: true,
      strict: true,
      trim: true,
    });

    const updateUseCase = makePostUpdateUseCase();

    const post = await updateUseCase.execute(id, {
      ...data,
      slug: parsedSlug,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "post",
      resourceId: post.id,
    });

    return res.status(200).send({
      post,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    if (error instanceof PostAlreadyExistsError) {
      return res.status(409).send({ message: error.message });
    }

    throw error;
  }
}
