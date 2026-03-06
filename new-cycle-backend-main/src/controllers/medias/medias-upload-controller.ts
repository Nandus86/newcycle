import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeMediaUploadUseCase } from "@/use-cases/factories/medias/make-medias-upload-use-case.ts";
import { StorageError } from "@/use-cases/errors/storage-error.ts";
import { FileUploadError } from "@/use-cases/errors/file-upload-error.ts";

export async function mediasUploadController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaParamsSchema = z.object({
    id: z.uuid(),
  });

  try {
    const { id } = mediaParamsSchema.parse(req.params);

    const mediaUploadUseCase = makeMediaUploadUseCase();

    const uploadedMedia = await mediaUploadUseCase.execute(id);

    return res.status(200).send({
      media: uploadedMedia,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof FileUploadError) {
      return res.status(400).send({ message: error.message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({ message: error.message });
    }

    if (error instanceof StorageError) {
      return res.status(424).send({ message: error.message });
    }

    throw error;
  }
}
