import { envServer } from "../env.server";
import { getAuthToken } from "./jwt-auth";
import { HTTPError, TimeoutError, NetworkError } from "./errors";
import { TAGS } from "./cache-tags";

// eslint-disable-next-line no-undef
interface HttpOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, unknown>;
  timeout?: number;
  throwOnError?: boolean;
  retry?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
  tags?: string[];
}

type AuthType = "server" | "user" | "none";

function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

function getTagsFromPath(path: string): string[] {
  const cleanPath = path.split("?")[0].toLowerCase();

  if (cleanPath.includes("products")) return [TAGS.products];
  if (cleanPath.includes("posts")) return [TAGS.posts];
  if (cleanPath.includes("categories")) return [TAGS.categories];
  if (cleanPath.includes("medias")) return [TAGS.medias];
  if (cleanPath.includes("quotes")) return [TAGS.quotes];
  if (cleanPath.includes("contacts")) return [TAGS.contacts];
  if (cleanPath.includes("product-specifications"))
    return [TAGS.specifications];
  if (cleanPath.includes("users")) return [TAGS.users];
  if (cleanPath.includes("banners")) return [TAGS.banners];
  if (cleanPath.includes("gallery")) return [TAGS.gallery];
  if (cleanPath.includes("partner-logos")) return [TAGS.partnerLogos];
  if (cleanPath.includes("logs")) return [TAGS.logs];

  return [];
}

class HttpClient {
  private baseURL: string;
  private authType: AuthType;

  private constructor(baseURL: string, authType: AuthType) {
    this.baseURL = baseURL;
    this.authType = authType;
  }

  static async createAuthenticatedClient(): Promise<HttpClient> {
    return new HttpClient(envServer.BACKEND_ENDPOINT, "user");
  }

  static createServerClient(): HttpClient {
    return new HttpClient(envServer.BACKEND_ENDPOINT, "server");
  }

  static createPublicClient(): HttpClient {
    return new HttpClient(envServer.BACKEND_ENDPOINT, "none");
  }

  private async request(
    path: string,
    options: HttpOptions = {},
  ): Promise<Response> {
    const {
      retry = false,
      retryAttempts = 2,
      retryDelay = 1000,
      timeout = 10000,
      ...fetchOptions
    } = options;

    if (retry) {
      return this.requestWithRetry(
        path,
        { ...fetchOptions, timeout },
        retryAttempts,
        retryDelay,
      );
    }

    return this.executeRequest(path, { ...fetchOptions, timeout });
  }

  private async executeRequest(
    path: string,
    options: HttpOptions,
  ): Promise<Response> {
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    const queryString = options.params ? buildQueryString(options.params) : "";
    const url = `${this.baseURL}/${normalizedPath}${queryString}`;

    const headers = new Headers(options.headers);

    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    await this.addAuthHeader(headers);

    let body: string | FormData | undefined;
    if (options.body) {
      if (options.body instanceof FormData) {
        body = options.body;
        headers.delete("Content-Type");
      } else {
        body = JSON.stringify(options.body);
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      options.timeout || 10000,
    );

    const isGetRequest = (options.method || "GET").toUpperCase() === "GET";
    const cacheTags = options.tags || getTagsFromPath(normalizedPath);

    // eslint-disable-next-line no-undef
    const fetchOptions: RequestInit = {
      ...options,
      headers,
      body,
      signal: controller.signal,
    };

    if (isGetRequest && cacheTags.length > 0) {
      fetchOptions.next = { tags: cacheTags };
    } else {
      fetchOptions.cache = "no-store";
    }

    try {
      const response = await fetch(url, fetchOptions);

      clearTimeout(timeoutId);

      if (options.throwOnError !== false && !response.ok) {
        throw await HTTPError.fromResponse(response);
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === "AbortError") {
        throw new TimeoutError(options.timeout || 10000);
      }

      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new NetworkError(error);
      }

      if (error instanceof HTTPError) {
        throw error;
      }

      throw error;
    }
  }

  private async requestWithRetry(
    path: string,
    options: HttpOptions,
    maxAttempts: number,
    delay: number,
  ): Promise<Response> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await this.executeRequest(path, options);
      } catch (error) {
        lastError = error as Error;

        const isLastAttempt = attempt === maxAttempts;
        const shouldRetry = this.shouldRetry(error);

        if (isLastAttempt || !shouldRetry) {
          throw error;
        }

        if (envServer.NODE_ENV === "development") {
          console.log(
            `[Retry ${attempt}/${maxAttempts}] Tentando novamente em ${delay}ms...`,
          );
        }

        await this.sleep(delay * attempt);
      }
    }

    throw lastError || new Error("Todas as tentativas falharam");
  }

  private shouldRetry(error: unknown): boolean {
    if (error instanceof TimeoutError || error instanceof NetworkError) {
      return true;
    }

    if (error instanceof HTTPError) {
      return error.isRetryable();
    }

    return false;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async addAuthHeader(headers: Headers): Promise<void> {
    if (this.authType === "server") {
      headers.set("Authorization", `Bearer ${envServer.SERVER_TOKEN}`);
    } else if (this.authType === "user") {
      const token = await getAuthToken();

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }
  }

  private async requestJSON<T>(
    path: string,
    options: HttpOptions = {},
  ): Promise<T> {
    const response = await this.request(path, options);
    return response.json();
  }

  private async requestText(
    path: string,
    options: HttpOptions = {},
  ): Promise<string> {
    const response = await this.request(path, options);
    return response.text();
  }

  private async requestRaw(
    path: string,
    options: HttpOptions = {},
  ): Promise<Response> {
    return this.request(path, options);
  }

  async get<T>(
    path: string,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<T> {
    return this.requestJSON<T>(path, {
      ...options,
      method: "GET",
    });
  }

  async getText(
    path: string,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<string> {
    return this.requestText(path, {
      ...options,
      method: "GET",
    });
  }

  async getBlob(
    path: string,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<Blob> {
    const response = await this.requestRaw(path, {
      ...options,
      method: "GET",
    });
    return response.blob();
  }

  async getRaw(
    path: string,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<Response> {
    return this.requestRaw(path, {
      ...options,
      method: "GET",
    });
  }

  async post<T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<T> {
    return this.requestJSON<T>(path, {
      ...options,
      method: "POST",
      body,
    });
  }

  async put<T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<T> {
    return this.requestJSON<T>(path, {
      ...options,
      method: "PUT",
      body,
    });
  }

  async patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<T> {
    return this.requestJSON<T>(path, {
      ...options,
      method: "PATCH",
      body,
    });
  }

  async del<T = void>(
    path: string,
    options?: Omit<HttpOptions, "method" | "body">,
  ): Promise<T> {
    const response = await this.request(path, {
      ...options,
      method: "DELETE",
    });

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }

    return undefined as T;
  }
}

export async function createAuthenticatedClient(): Promise<HttpClient> {
  return HttpClient.createAuthenticatedClient();
}

export function createServerClient(): HttpClient {
  return HttpClient.createServerClient();
}

export function createPublicClient(): HttpClient {
  return HttpClient.createPublicClient();
}

export async function get<T>(
  client: HttpClient,
  path: string,
  options?: HttpOptions,
): Promise<T> {
  return client.get<T>(path, options);
}

export async function getText(
  client: HttpClient,
  path: string,
): Promise<string> {
  return client.getText(path);
}

export async function getBlob(client: HttpClient, path: string): Promise<Blob> {
  return client.getBlob(path);
}

export async function post<T>(
  client: HttpClient,
  path: string,
  body?: unknown,
): Promise<T> {
  return client.post<T>(path, body);
}

export async function put<T>(
  client: HttpClient,
  path: string,
  body?: unknown,
): Promise<T> {
  return client.put<T>(path, body);
}

export async function patch<T>(
  client: HttpClient,
  path: string,
  body?: unknown,
): Promise<T> {
  return client.patch<T>(path, body);
}

export async function del<T = void>(
  client: HttpClient,
  path: string,
): Promise<T> {
  return client.del<T>(path);
}
