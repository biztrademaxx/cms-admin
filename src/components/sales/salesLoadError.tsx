"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";

export function useBrowserOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const updateStatus = () => setIsOnline(window.navigator.onLine);
    updateStatus();
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  return isOnline;
}

function getErrorText(error: unknown, depth = 0): string {
  if (depth > 3 || error == null) return "";
  if (typeof error === "string") return error;
  if (Array.isArray(error)) {
    return error.map((item) => getErrorText(item, depth + 1)).filter(Boolean).join(" ");
  }
  if (error instanceof Error) {
    return [error.message, getErrorText(error.cause, depth + 1)].filter(Boolean).join(" ");
  }
  if (typeof error !== "object") return "";

  const details = error as {
    message?: unknown;
    cause?: unknown;
    networkError?: unknown;
    graphQLErrors?: unknown;
    errors?: unknown;
    extensions?: unknown;
  };
  return [
    getErrorText(details.message, depth + 1),
    getErrorText(details.cause, depth + 1),
    getErrorText(details.networkError, depth + 1),
    getErrorText(details.graphQLErrors, depth + 1),
    getErrorText(details.errors, depth + 1),
    getErrorText(details.extensions, depth + 1),
  ].filter(Boolean).join(" ");
}

export function getSalesLoadErrorMessage(error: unknown, isOnline: boolean) {
  if (!isOnline) {
    return "You are offline. Reconnect to the internet to refresh Sales data.";
  }

  const message = getErrorText(error).toLowerCase();
  if (/database server|database|prisma|can't reach|cannot connect|connection refused|econnrefused|econnreset|timed out|timeout/.test(message)) {
    return "The Sales service cannot reach its database right now. Try again when the connection is restored.";
  }
  if (/failed to fetch|network|response not successful|status code [45][0-9][0-9]|fetch failed|enotfound/.test(message)) {
    return "Could not connect to Sales. Check your internet connection and retry.";
  }
  return "Could not load Sales data. Please try again.";
}

type SalesLoadErrorNoticeProps = {
  error?: unknown;
  isOnline: boolean;
  onRetry: () => void | Promise<unknown>;
  retrying?: boolean;
};

export function SalesLoadErrorNotice({
  error,
  isOnline,
  onRetry,
  retrying = false,
}: SalesLoadErrorNoticeProps) {
  return (
    <div
      role="alert"
      className={
        "flex flex-col gap-3 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between " +
        (isOnline
          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200")
      }
    >
      <div>
        <p>{getSalesLoadErrorMessage(error, isOnline)}</p>
        {Boolean(error) && process.env.NODE_ENV === "development" && (
          <details className="mt-1 text-xs opacity-80">
            <summary className="cursor-pointer">Technical details</summary>
            <p className="mt-1 break-words">{getErrorText(error)}</p>
          </details>
        )}
      </div>
      <Button
        size="sm"
        variant="outline"
        disabled={retrying || !isOnline}
        onClick={() => void onRetry()}
      >
        {retrying ? "Retrying..." : "Retry"}
      </Button>
    </div>
  );
}
