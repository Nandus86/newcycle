import type { FastifyReply, FastifyRequest } from "fastify";
import { z, ZodError } from "zod";
import { InvalidCredentialsError } from "@/use-cases/errors/invalid-credentials-error.ts";
import { makeAuthenticateUseCase } from "@/use-cases/factories/users/make-user-authenticate-use-case.ts";

export async function usersAuthenticateController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  const authenticateBodySchema = z.object({
    email: z.email(),
    password: z.string().min(6),
  });

  const { email, password } = authenticateBodySchema.parse(req.body);

  try {
    const authenticateUseCase = makeAuthenticateUseCase();

    const user = await authenticateUseCase.execute({ email, password });

    const token = await res.jwtSign(
      {},
      {
        sign: {
          sub: user.id,
          expiresIn: "1d",
        },
      },
    );

    return res.status(200).send({ token });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).send({ message: err.message });
    }

    if (err instanceof InvalidCredentialsError) {
      return res.status(400).send({ message: err.message });
    }

    throw err;
  }
}
