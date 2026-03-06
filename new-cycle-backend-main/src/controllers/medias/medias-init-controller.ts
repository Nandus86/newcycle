import { makeMediaInitUseCase } from "@/use-cases/factories/medias/make-medias-init-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import {
  generateMediaKey,
  isSupportedMimeType,
  validateFileTypeConsistency,
} from "@/utils/media-helpers.ts";
import { FileUploadError } from "@/use-cases/errors/file-upload-error.ts";
import { KeyRequiredError } from "@/use-cases/errors/key-required-error.ts";
import { FileTypeError } from "@/use-cases/errors/file-type-error.ts";
import { FileExtensionNotMatchError } from "@/use-cases/errors/file-extension-not-match-error.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function mediasInitController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const mediaBodySchema = z.object({
    filename: z.string(),
    mimeType: z.string(),
    isPublic: z.boolean(),
    width: z.number().optional(),
    height: z.number().optional(),
  });

  try {
    const data = mediaBodySchema.parse(req.body);

    const isSupported = isSupportedMimeType(data.mimeType);
    if (!isSupported) {
      throw new FileTypeError();
    }

    const isConsistent = validateFileTypeConsistency(
      data.filename,
      data.mimeType,
    );
    if (!isConsistent) {
      throw new FileExtensionNotMatchError();
    }

    const key = generateMediaKey(data.filename);
    if (!key) {
      throw new KeyRequiredError();
    }

    const mediaInitUseCase = makeMediaInitUseCase();

    const mediaInit = await mediaInitUseCase.execute({
      key,
      filename: data.filename,
      mimeType: data.mimeType,
      isPublic: data.isPublic,
      width: data.width,
      height: data.height,
    });

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "media",
      resourceId: mediaInit.id,
    });

    return res.status(201).send(mediaInit);
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({
        message: error.issues[0].message,
      });
    }

    if (error instanceof FileTypeError) {
      return res.status(415).send({
        message: error.message,
      });
    }

    if (error instanceof FileExtensionNotMatchError) {
      return res.status(400).send({
        message: error.message,
      });
    }

    if (error instanceof FileUploadError) {
      return res.status(500).send({
        message: error.message,
      });
    }

    throw error;
  }
}
