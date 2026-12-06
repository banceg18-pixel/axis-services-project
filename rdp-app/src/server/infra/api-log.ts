import "server-only";
import { connect } from "node:net";
import type { Prisma, ProviderCode } from "@prisma/client";
import { maskSecrets, maskUrl } from "@/domain/mask";
import { prisma } from "@/lib/db";
import { InfraError, type ApiContext } from "./types";

// Every provider API call is recorded in provider_api_logs (request and
// response, secrets masked) and shown in the admin order page
// (docs/RDPFLEX_SPEC.md §7).

const MAX_LOGGED_CHARS = 20_000;

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const masked = maskSecrets(value);
  const text = JSON.stringify(masked);
  if (text === undefined) return undefined;
  return text.length > MAX_LOGGED_CHARS ? { truncated: text.slice(0, MAX_LOGGED_CHARS) } : (masked as Prisma.InputJsonValue);
}

export async function logApiCall(entry: {
  providerCode: ProviderCode;
  ctx: ApiContext;
  operation: string;
  method: string;
  url: string;
  requestBody?: unknown;
  responseStatus?: number | null;
  responseBody?: unknown;
  durationMs: number;
  error?: string | null;
}): Promise<void> {
  await prisma.providerApiLog
    .create({
      data: {
        providerCode: entry.providerCode,
        orderId: entry.ctx.orderId ?? null,
        serverId: entry.ctx.serverId ?? null,
        operation: entry.operation,
        method: entry.method,
        url: maskUrl(entry.url),
        requestBody: asJson(entry.requestBody),
        responseStatus: entry.responseStatus ?? null,
        responseBody: asJson(entry.responseBody),
        durationMs: Math.round(entry.durationMs),
        error: entry.error ?? null,
      },
    })
    .catch((e: unknown) => console.error("[infra] could not write provider_api_logs:", e));
}

export type ProviderRequest = {
  operation: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  headers?: Record<string, string>;
  /** JSON body (serialized here) or an already encoded string/form. */
  body?: unknown;
  rawBody?: string | URLSearchParams;
  /** Default 30 s. */
  timeoutMs?: number;
  /** Status codes treated as success besides 2xx (e.g. 404 when looking a server up). */
  acceptStatus?: number[];
  /** The whole request body is a secret (e.g. a stored password): logged as "***". */
  redactBody?: boolean;
};

export type ProviderResponse<T> = { status: number; data: T };

/** fetch with timeout, logging and error mapping, for the live adapters. */
export async function providerFetch<T = unknown>(code: ProviderCode, ctx: ApiContext, req: ProviderRequest): Promise<ProviderResponse<T>> {
  const started = performance.now();
  const body = req.rawBody ?? (req.body !== undefined ? JSON.stringify(req.body) : undefined);
  const headers: Record<string, string> = { accept: "application/json", ...req.headers };
  if (req.body !== undefined && !req.rawBody) headers["content-type"] ??= "application/json";

  let status: number | null = null;
  let data: unknown = null;
  let error: string | null = null;
  try {
    const res = await fetch(req.url, { method: req.method, headers, body, signal: AbortSignal.timeout(req.timeoutMs ?? 30_000) });
    status = res.status;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text.slice(0, 2_000);
    }
    if (!res.ok && !req.acceptStatus?.includes(res.status)) {
      error = `HTTP ${res.status}`;
      throw new InfraError(`${req.operation}: HTTP ${res.status}`, res.status === 429 || res.status >= 500, res.status);
    }
    return { status: res.status, data: data as T };
  } catch (e) {
    if (e instanceof InfraError) throw e;
    error = e instanceof Error ? e.message : String(e);
    throw new InfraError(`${req.operation}: ${error}`, true);
  } finally {
    await logApiCall({
      providerCode: code,
      ctx,
      operation: req.operation,
      method: req.method,
      url: req.url,
      requestBody: req.redactBody
        ? "***"
        : (req.body ?? (req.rawBody instanceof URLSearchParams ? Object.fromEntries(req.rawBody) : req.rawBody)),
      responseStatus: status,
      responseBody: data,
      durationMs: performance.now() - started,
      error,
    });
  }
}

/** TCP connection to the Remote Desktop port (live mode). */
export function tcpPortOpen(host: string, port: number, timeoutMs = 5_000): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port });
    const done = (open: boolean) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(timeoutMs, () => done(false));
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
  });
}
