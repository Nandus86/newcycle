import { envServer } from "@/lib/env.server";
import { absoluteUrl } from "@/lib/seo";

interface PurgeOptions {
  urls?: string[];
  paths?: string[];
  purgeEverything?: boolean;
  fallbackToPurgeEverything?: boolean;
}

let warnedMissingCredentials = false;

async function requestPurge(body: Record<string, unknown>) {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${envServer.CLOUDFLARE_ZONE_ID}/purge_cache`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${envServer.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    },
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    const reason =
      result?.errors
        ?.map((error: { message?: string }) => error.message)
        .filter(Boolean)
        .join("; ") || response.statusText;

    console.error("Falha ao limpar o cache da Cloudflare:", reason);
    return false;
  }

  return true;
}

export async function purgeCloudflareCache(
  options?: PurgeOptions,
): Promise<boolean> {
  if (!envServer.CLOUDFLARE_ZONE_ID || !envServer.CLOUDFLARE_API_TOKEN) {
    if (!warnedMissingCredentials && envServer.NODE_ENV !== "test") {
      console.warn(
        "Cloudflare: CLOUDFLARE_ZONE_ID ou CLOUDFLARE_API_TOKEN não configurados. Pulando limpeza de cache.",
      );
      warnedMissingCredentials = true;
    }
    return false;
  }

  const fallbackToPurgeEverything =
    options?.fallbackToPurgeEverything !== false;

  const pathUrls =
    options?.paths
      ?.map((path) => path.trim())
      .filter(Boolean)
      .map((path) => {
        if (/^https?:\/\//i.test(path)) {
          return path;
        }
        const normalized = `/${path.replace(/^\/+/, "")}`;
        return absoluteUrl(normalized);
      }) ?? [];

  const urls = Array.from(
    new Set(
      [...(options?.urls ?? []), ...pathUrls]
        .map((url) => url.trim())
        .filter(Boolean),
    ),
  ).slice(0, 30);

  try {
    // Default to a full zone purge so content updates immediately propagate.
    const requestedPurgeEverything = options?.purgeEverything ?? true;
    const shouldPurgeEverything = requestedPurgeEverything || urls.length === 0;
    const payload = shouldPurgeEverything
      ? { purge_everything: true }
      : { files: urls };

    const success = await requestPurge(payload);

    if (!success && !shouldPurgeEverything && fallbackToPurgeEverything) {
      return requestPurge({ purge_everything: true });
    }

    return success;
  } catch (error) {
    console.error("Erro ao solicitar limpeza de cache na Cloudflare:", error);
    return false;
  }
}
