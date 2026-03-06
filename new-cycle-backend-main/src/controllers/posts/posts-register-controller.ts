import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import slugify from "slugify";
import { makePostRegisterUseCase } from "@/use-cases/factories/posts/make-post-register-use-case.ts";
import { PostAlreadyExistsError } from "@/use-cases/errors/post-already-exists-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function postsRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const postRegisterSchema = z.object({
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
    const data = postRegisterSchema.parse(req.body);

    const parsedSlug = slugify.default(data.slug, {
      lower: true,
      strict: true,
      trim: true,
    });

    const registerUseCase = makePostRegisterUseCase();

    const post = await registerUseCase.execute({
      ...data,
      slug: parsedSlug,
    });

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "post",
      resourceId: post.id,
    });

    return res.status(201).send({
      post,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof PostAlreadyExistsError) {
      return res.status(409).send({ message: error.message });
    }

    throw error;
  }
}
