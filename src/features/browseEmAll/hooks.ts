// src/features/browseEmAll/hooks.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/shared/lib/apiError";
import { useUserStore } from "@/shared/stores/user-store";
import type { BrowserInfo } from "@/entities/browseEmAll";
import { listBrowsers } from "./api";

export interface Resource<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  reload: () => Promise<void>;
  setData: (next: T) => void;
}

/**
 * Loads `fetcher` and re-runs it every `intervalMs` while `shouldPoll(data)` is true.
 * Polling pauses while the tab is hidden.
 */
export function useResource<T>(
  fetcher: () => Promise<T>,
  deps: unknown[],
  opts: { intervalMs?: number; shouldPoll?: (data: T | undefined) => boolean } = {},
): Resource<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const dataRef = useRef<T | undefined>(undefined);

  const reload = useCallback(async () => {
    try {
      const next = await fetcherRef.current();
      dataRef.current = next;
      setData(next);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setLoading(true);
    dataRef.current = undefined;
    const tick = async () => {
      await reload();
      if (stopped) return;
      const { intervalMs, shouldPoll } = optsRef.current;
      if (intervalMs && (!shouldPoll || shouldPoll(dataRef.current))) {
        timer = setTimeout(function wait() {
          if (stopped) return;
          if (document.hidden) timer = setTimeout(wait, intervalMs);
          else void tick();
        }, intervalMs);
      }
    };
    void tick();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    data,
    error,
    loading,
    reload,
    setData: (next: T) => {
      dataRef.current = next;
      setData(next);
    },
  };
}

const ACTIVE = new Set(["queued", "running", "pending"]);
export const isActiveStatus = (status: string | null | undefined) => !!status && ACTIVE.has(status);

let browserCache: Promise<BrowserInfo[]> | null = null;

/** Browsers the service can launch (cached for the page lifetime). */
export function useBrowserAvailability(): BrowserInfo[] | undefined {
  const [list, setList] = useState<BrowserInfo[]>();
  useEffect(() => {
    browserCache ??= listBrowsers().catch((err) => {
      browserCache = null;
      throw err;
    });
    browserCache.then(setList, () => setList(undefined));
  }, []);
  return list;
}

/** Roles that may start sessions and edit tests; everyone in the tenant may view. */
export function useCanWrite(): boolean {
  const role = useUserStore((s) => s.currentUser?.role);
  return role === "admin" || role === "test_engineer" || role === "developer";
}

export function useIsAdmin(): boolean {
  return useUserStore((s) => s.currentUser?.role) === "admin";
}
