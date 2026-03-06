import type { FastifyReply, FastifyRequest } from "fastify";

export async function healthCheck(_req: FastifyRequest, res: FastifyReply) {
  return res.status(200).send({ message: "OK" });
}
