import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { APIResponse } from "@/types/common";
import { envServer } from "../env.server";

export class HTTPError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public details?: unknown,
    public response?: Response,
  ) {
    super(message);
    this.name = "HTTPError";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, HTTPError);
    }
  }

  static async fromResponse(response: Response): Promise<HTTPError> {
    const status = response.status;
    let message = response.statusText || "Erro HTTP";
    let details: unknown;

    try {
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const errorData = await response.json();

        message =
          errorData.message ||
          errorData.error ||
          errorData.error_description ||
          errorData.detail ||
          message;

        details = errorData;
      }
    } catch {
      message = getDefaultMessageForStatus(status);
    }

    return new HTTPError(message, status, details, response);
  }

  isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }

  isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  isServerError(): boolean {
    return this.status >= 500 && this.status < 600;
  }

  isRetryable(): boolean {
    return [408, 429, 502, 503, 504].includes(this.status);
  }
}

export class TimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`A requisição excedeu o tempo limite de ${timeoutMs}ms`);
    this.name = "TimeoutError";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, TimeoutError);
    }
  }
}

export class NetworkError extends Error {
  constructor(originalError?: Error) {
    super("Erro de conexão. Verifique sua internet e tente novamente.");
    this.name = "NetworkError";
    this.cause = originalError;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, NetworkError);
    }
  }
}

export const ErrorMessages = {
  // 4xx - Erros do cliente
  VALIDATION_ERROR: "Dados inválidos na requisição",
  UNAUTHORIZED: "Você precisa estar autenticado para acessar este recurso",
  FORBIDDEN: "Você não tem permissão para acessar este recurso",
  NOT_FOUND: "O recurso solicitado não foi encontrado",
  CONFLICT: "Este recurso já existe ou está em conflito com outro",
  RATE_LIMIT: "Muitas requisições. Aguarde um momento e tente novamente",

  // 5xx - Erros do servidor
  INTERNAL_ERROR:
    "Erro interno do servidor. Tente novamente em alguns instantes",
  BAD_GATEWAY: "Erro ao comunicar com o servidor. Tente novamente",
  SERVICE_UNAVAILABLE:
    "Serviço temporariamente indisponível. Tente novamente em breve",
  GATEWAY_TIMEOUT: "O servidor demorou muito para responder. Tente novamente",

  // Erros especiais
  TIMEOUT: "A requisição demorou muito tempo e foi cancelada",
  NETWORK_ERROR: "Erro de conexão. Verifique sua internet",
  CONFIG_ERROR: "Erro de configuração do servidor",
  UNKNOWN_ERROR: "Ocorreu um erro inesperado",

  // Erros de constraint (banco de dados)
  FOREIGN_KEY_CONSTRAINT:
    "Este item não pode ser excluído pois está sendo usado em outro lugar",
} as const;

// Mapeia constraints de chave estrangeira para mensagens amigáveis
const CONSTRAINT_MESSAGES: Record<string, string> = {
  quotes_contactId_fkey:
    "Este contato não pode ser excluído pois possui cotações vinculados",
  posts_categoryId_fkey:
    "Esta categoria não pode ser excluída pois possui posts vinculados",
  posts_featuredImageId_fkey:
    "Esta mídia não pode ser excluída pois está sendo usada como imagem de destaque em posts",
  products_categoryId_fkey:
    "Esta categoria não pode ser excluída pois possui produtos vinculados",
  products_featuredImageId_fkey:
    "Esta mídia não pode ser excluída pois está sendo usada como imagem de destaque em produtos",
  specifications_productId_fkey:
    "Este produto não pode ser excluído pois possui especificações vinculadas",
};

/**
 * Detecta erros de constraint de chave estrangeira do Prisma e retorna mensagem amigável
 */
function extractConstraintError(errorMessage: string): string | null {
  // Padrão: "Foreign key constraint violated on the constraint: `constraint_name`"
  const constraintMatch = errorMessage.match(
    /Foreign key constraint violated on the constraint:\s*`([^`]+)`/i,
  );

  if (!constraintMatch) {
    return null;
  }

  const constraintName = constraintMatch[1];

  // Retorna mensagem específica ou mensagem genérica
  return (
    CONSTRAINT_MESSAGES[constraintName] || ErrorMessages.FOREIGN_KEY_CONSTRAINT
  );
}

function getDefaultMessageForStatus(status: number): string {
  const statusMessages: Record<number, string> = {
    400: ErrorMessages.VALIDATION_ERROR,
    401: ErrorMessages.UNAUTHORIZED,
    403: ErrorMessages.FORBIDDEN,
    404: ErrorMessages.NOT_FOUND,
    409: ErrorMessages.CONFLICT,
    429: ErrorMessages.RATE_LIMIT,
    500: ErrorMessages.INTERNAL_ERROR,
    502: ErrorMessages.BAD_GATEWAY,
    503: ErrorMessages.SERVICE_UNAVAILABLE,
    504: ErrorMessages.GATEWAY_TIMEOUT,
  };

  return statusMessages[status] || ErrorMessages.UNKNOWN_ERROR;
}

export interface ErrorResult {
  body: APIResponse<never>;
  status: number;
  shouldClearAuth?: boolean;
}

export function formatError(error: unknown): ErrorResult {
  // Only log unexpected errors (server errors, network issues, unknown errors)
  // Skip logging expected client errors (4xx) like 404, 400, 409
  const shouldLog =
    !(error instanceof HTTPError && error.isClientError()) &&
    !(error instanceof ZodError); // Validation errors are also expected

  if (envServer.NODE_ENV === "development" && shouldLog) {
    console.error("=".repeat(80));
    console.error("Error Details:");
    console.error("Type:", error?.constructor?.name || typeof error);
    console.error("Error:", error);
    if (error instanceof Error) {
      console.error("Stack:", error.stack);
    }
    console.error("=".repeat(80));
  } else if (envServer.NODE_ENV !== "development") {
    console.error("Error:", error instanceof Error ? error.message : error);
  }

  if (error instanceof ZodError) {
    return {
      body: {
        success: false,
        message: ErrorMessages.VALIDATION_ERROR,
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
          code: issue.code,
        })),
      },
      status: 400,
    };
  }

  if (error instanceof HTTPError) {
    const isAuthError = error.isAuthError();

    // Verifica se é erro de constraint de chave estrangeira
    const constraintMessage = extractConstraintError(error.message);

    return {
      body: {
        success: false,
        message: constraintMessage || error.message,
        ...(envServer.NODE_ENV === "development" && error.details
          ? {
              errors: Array.isArray(error.details)
                ? error.details
                : [error.details],
            }
          : {}),
      },
      status: error.status,
      shouldClearAuth: isAuthError,
    };
  }

  if (error instanceof TimeoutError) {
    return {
      body: {
        success: false,
        message: error.message,
      },
      status: 408,
    };
  }

  if (error instanceof NetworkError) {
    return {
      body: {
        success: false,
        message: error.message,
      },
      status: 503,
    };
  }

  if (error instanceof Error && error.name === "AbortError") {
    return {
      body: {
        success: false,
        message: ErrorMessages.TIMEOUT,
      },
      status: 408,
    };
  }

  if (error instanceof TypeError && error.message.includes("fetch")) {
    return {
      body: {
        success: false,
        message: ErrorMessages.NETWORK_ERROR,
      },
      status: 503,
    };
  }

  return {
    body: {
      success: false,
      message: ErrorMessages.UNKNOWN_ERROR,
      ...(envServer.NODE_ENV === "development"
        ? {
            errors: [
              error instanceof Error
                ? { message: error.message, stack: error.stack }
                : { message: String(error) },
            ],
          }
        : {}),
    },
    status: 500,
  };
}

export function handleAPIError(error: unknown): NextResponse {
  const { body, status, shouldClearAuth } = formatError(error);

  const response = NextResponse.json(body, { status });

  if (shouldClearAuth) {
    response.cookies.delete("auth_token");
    response.headers.set("X-Auth-Required", "true");
    response.headers.set("X-Redirect", "/");
  }

  return response;
}

export async function handleActionError(
  error: unknown,
): Promise<APIResponse<never>> {
  const { body } = formatError(error);
  return body;
}

export function isHTTPError(
  error: unknown,
  status?: number,
): error is HTTPError {
  if (!(error instanceof HTTPError)) {
    return false;
  }

  if (status !== undefined) {
    return error.status === status;
  }

  return true;
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof HTTPError) {
    return error.isRetryable();
  }

  if (error instanceof TimeoutError || error instanceof NetworkError) {
    return true;
  }

  return false;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof HTTPError || error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return ErrorMessages.UNKNOWN_ERROR;
}

export function createHTTPError(
  message: string,
  status: number,
  details?: unknown,
): HTTPError {
  return new HTTPError(message, status, details);
}
