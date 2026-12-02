// src/shared/lib/apiError.ts
import { isAxiosError } from "axios";

// Our services answer errors with `{ error: string }`.
export function getApiErrorMessage(
  error: unknown,
  fallback = "The request failed. Please try again.",
): string {
  if (isAxiosError<{ error?: unknown }>(error)) {
    const message = error.response?.data?.error;
    if (typeof message === "string") return message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

/** Stable error code some endpoints add next to the message (e.g. "SEAT_LIMIT"). */
export function getApiErrorCode(error: unknown): string | undefined {
  if (isAxiosError<{ code?: unknown }>(error)) {
    const code = error.response?.data?.code;
    if (typeof code === "string") return code;
  }
  return undefined;
}
