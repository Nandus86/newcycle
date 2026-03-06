import type { FastifyReply, FastifyRequest } from "fastify";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { makeProfileUseCase } from "@/use-cases/factories/users/make-user-profile-use-case.ts";
import { ZodError } from "zod";

export async function usersProfileController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const { sub } = req.user;

  try {
    const profileUseCase = makeProfileUseCase();

    const user = await profileUseCase.execute(sub);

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

    throw error;
  }
}
