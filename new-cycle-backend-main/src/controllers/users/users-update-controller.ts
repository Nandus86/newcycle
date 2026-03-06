import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { UsersAlreadyExistsError } from "@/use-cases/errors/users-already-exists-error.ts";
import { WrongPasswordError } from "@/use-cases/errors/wrong-password-error.ts";
import { makeUpdateUseCase } from "@/use-cases/factories/users/make-user-update-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";

export async function usersUpdateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const updateUserParamsSchema = z.object({
    id: z.uuid(),
  });

  const updateUserBodySchema = z.object({
    name: z.string().optional(),
    email: z.email().optional(),
    password: z.string().min(6).optional(),
    oldPassword: z.string().min(6).optional(),
  });

  try {
    const { id } = updateUserParamsSchema.parse(req.params);

    const { name, email, password, oldPassword } = updateUserBodySchema.parse(
      req.body,
    );

    const updateUseCase = makeUpdateUseCase();

    const user = await updateUseCase.execute({
      id,
      name,
      email,
      password,
      oldPassword,
    });

    await registerAuditLog(req, {
      action: "UPDATE",
      resourceType: "user",
      resourceId: user.id,
    });

    return res.status(200).send({
      user: {
        ...user,
        passwordHash: undefined,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).send({ message: error.issues[0].message });
    }

    if (error instanceof ResourceNotFoundError) {
      return res.status(404).send({
        message: error.message,
      });
    }

    if (error instanceof WrongPasswordError) {
      return res.status(400).send({
        message: error.message,
      });
    }

    if (error instanceof UsersAlreadyExistsError) {
      return res.status(409).send({
        message: error.message,
      });
    }

    throw error;
  }
}
