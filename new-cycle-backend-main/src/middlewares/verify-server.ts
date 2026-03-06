import { FastifyRequest, FastifyReply } from "fastify";
import { env } from "@/config/env.ts";

export async function verifyServer(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const authHeader = request.headers.authorization;

    // Verificar se o header Authorization existe
    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Missing Authorization header",
      });
    }

    // Verificar se está no formato "Bearer <token>"
    if (!authHeader.startsWith("Bearer ")) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid Authorization format. Expected: Bearer <token>",
      });
    }

    // Extrair o token
    const token = authHeader.slice(7); // Remove "Bearer "

    // Verificar se o token não está vazio
    if (!token.trim()) {
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Empty token provided",
      });
    }

    // Verificar se o token é válido
    if (token !== env.SERVER_TOKEN) {
      // Log da tentativa inválida (para monitoramento)
      console.warn(`🚨 Invalid server token attempt from ${request.ip}`, {
        timestamp: new Date().toISOString(),
        ip: request.ip,
        method: request.method,
        url: request.url,
        tokenPrefix: token.substring(0, 8) + "...",
      });

      return reply.status(401).send({
        error: "Unauthorized",
        message: "Invalid server token",
      });
    }

    // Log de acesso bem-sucedido (opcional)
    if (env.NODE_ENV === "dev") {
      console.log(
        `✅ Valid access from ${request.ip} to ${request.method} ${request.url}`,
      );
    }

    // Token válido - continuar com a requisição
  } catch (error) {
    console.error("Error in server token verification:", error);
    return reply.status(500).send({
      error: "Internal Server Error",
      message: "Token verification failed",
    });
  }
}
