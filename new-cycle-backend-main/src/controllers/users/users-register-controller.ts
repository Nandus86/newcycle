import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { UsersAlreadyExistsError } from "@/use-cases/errors/users-already-exists-error.ts";
import { makeRegisterUseCase } from "@/use-cases/factories/users/make-user-register-use-case.ts";
import { registerAuditLog } from "@/utils/audit-log.ts";

export async function usersRegisterController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const createUserBodySchema = z.object({
    name: z.string(),
    email: z.email(),
    password: z.string().min(6),
  });

  const { name, email, password } = createUserBodySchema.parse(req.body);

  try {
    const registerUseCase = makeRegisterUseCase();

    const user = await registerUseCase.execute({ name, email, password });

    await registerAuditLog(req, {
      action: "CREATE",
      resourceType: "user",
      resourceId: user.id,
    });

    return res.status(201).send({
      user: {
        ...user,
        passwordHash: undefined,
      },
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).send({ message: err.message });
    }

    if (err instanceof UsersAlreadyExistsError) {
      return res.status(409).send({ message: err.message });
    }

    throw err;
  }
}
