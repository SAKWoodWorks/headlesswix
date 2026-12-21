import { wixFetch } from "./sdk";

const WIX_API_BASE = "https://www.wixapis.com";
const REQUEST_TIMEOUT_MS = 15_000;

type QueryValue = string | readonly string[];

interface WixRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
}

/** REST requests use the same visitor identity and token storage as the Wix SDK modules. */
export async function wixRequest<T = Record<string, any>>(
  path: string,
  { method = "POST", body, query }: WixRequestOptions = {},
): Promise<T> {
  const url = new URL(path, WIX_API_BASE);
  for (const [key, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value as string]) {
      url.searchParams.append(key, item);
    }
  }

  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let response: Response;

  try {
    const timedOut = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => {
        const error = Object.assign(new Error(`Wix request timed out after ${REQUEST_TIMEOUT_MS} ms.`), {
          code: "WIX_REQUEST_TIMEOUT",
          status: 408,
        });
        reject(error);
        controller.abort(error);
      }, REQUEST_TIMEOUT_MS);
    });

    response = await Promise.race([
      wixFetch(url.toString(), {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      }),
      timedOut,
    ]);
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const applicationError = payload?.details?.applicationError;
    const error = new Error(applicationError?.description || payload?.message || `Wix request failed (${response.status}).`);
    Object.assign(error, {
      status: response.status,
      code: applicationError?.code,
      details: payload?.details,
      requestId: applicationError?.requestId ?? payload?.requestId,
    });
    throw error;
  }

  return response.json() as Promise<T>;
}
