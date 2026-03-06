import type { FastifyRequest, FastifyReply } from "fastify";

export async function verifyJWT(req: FastifyRequest, res: FastifyReply) {
  try {
    await req.jwtVerify();
  } catch (err: unknown) {
    if (err instanceof Error) {
      return res.status(401).send({ message: err.message });
    }
    return res.status(401).send({ message: "Unauthorized" });
  }
}
