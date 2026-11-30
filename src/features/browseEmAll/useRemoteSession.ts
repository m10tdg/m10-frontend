// src/features/browseEmAll/useRemoteSession.ts
// Connects to a running remote browser: binary JPEG frames in, JSON input events out.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Step, Target } from "@/entities/browseEmAll";
import { artifactUrl, sessionSocketUrl } from "./api";

export interface RemoteState {
  url: string;
  title: string;
  tabs: { index: number; url: string }[];
  active: number;
  viewport: { width: number; height: number };
  browser: string;
  kind: string;
  mode?: string;
  steps?: number;
}

export interface RemoteLogEntry {
  id: number;
  at: number;
  level: "error" | "warning" | "info";
  text: string;
}

export interface RemoteEvents {
  onStep?: (step: Step) => void;
  onSteps?: (steps: Step[]) => void;
  onStepUpdate?: (stepId: string, patch: Partial<Step>) => void;
  onStepRemove?: (ids: string[]) => void;
  onPicked?: (target: Target) => void;
  onHighlightResult?: (res: { requestId?: string; count?: number; error?: string }) => void;
  onScreenshot?: (url: string) => void;
  onStateSaved?: (info: { cookies: number; origins: number }) => void;
}

type ClientMessage = Record<string, unknown> & { t: string };

export type ConnectionStatus = "connecting" | "open" | "reconnecting" | "closed";

export function useRemoteSession(sessionId: string | null | undefined, events: RemoteEvents = {}) {
  const [frame, setFrame] = useState<string | null>(null);
  const [state, setState] = useState<RemoteState | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [closedReason, setClosedReason] = useState<string | null>(null);
  const [mode, setMode] = useState<string | null>(null);
  const [log, setLog] = useState<RemoteLogEntry[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const eventsRef = useRef(events);
  eventsRef.current = events;
  const frameUrlRef = useRef<string | null>(null);
  const logId = useRef(0);

  const pushLog = useCallback((level: RemoteLogEntry["level"], text: string) => {
    setLog((prev) => [...prev.slice(-199), { id: ++logId.current, at: Date.now(), level, text }]);
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    let disposed = false;
    let finished = false;
    let retry = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let pingTimer: ReturnType<typeof setInterval> | undefined;

    const connect = () => {
      const ws = new WebSocket(sessionSocketUrl(sessionId));
      ws.binaryType = "blob";
      wsRef.current = ws;

      ws.onopen = () => {
        retry = 0;
        setStatus("open");
        pingTimer = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify({ t: "ping" })), 25_000);
      };

      ws.onmessage = (ev) => {
        if (ev.data instanceof Blob) {
          const url = URL.createObjectURL(ev.data);
          const prev = frameUrlRef.current;
          frameUrlRef.current = url;
          setFrame(url);
          // Give the <img> a moment to swap before releasing the old frame.
          if (prev) setTimeout(() => URL.revokeObjectURL(prev), 1000);
          return;
        }
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        const e = eventsRef.current;
        switch (msg.t) {
          case "state":
            setState(msg as unknown as RemoteState);
            if (typeof msg.mode === "string") setMode(msg.mode);
            break;
          case "mode":
            setMode(String(msg.mode));
            break;
          case "console":
            pushLog(msg.level === "error" ? "error" : "warning", String(msg.text));
            break;
          case "dialog":
            pushLog("info", `${String(msg.type)} dialog: ${String(msg.message)}`);
            break;
          case "error":
            pushLog("error", String(msg.message));
            break;
          case "screenshot": {
            const url = artifactUrl(String(msg.url));
            if (url) e.onScreenshot?.(url);
            break;
          }
          case "steps":
            e.onSteps?.(msg.steps as Step[]);
            break;
          case "step":
            e.onStep?.(msg.step as Step);
            break;
          case "stepUpdate":
            e.onStepUpdate?.(String(msg.stepId), msg.patch as Partial<Step>);
            break;
          case "stepRemove":
            e.onStepRemove?.(msg.ids as string[]);
            break;
          case "picked":
            e.onPicked?.(msg.target as Target);
            break;
          case "highlightResult":
            e.onHighlightResult?.(msg as { requestId?: string; count?: number; error?: string });
            break;
          case "stateSaved":
            e.onStateSaved?.(msg as unknown as { cookies: number; origins: number });
            break;
          case "closed":
            finished = true;
            setClosedReason(String(msg.reason ?? "Session ended"));
            setStatus("closed");
            break;
        }
      };

      ws.onclose = (ev) => {
        if (pingTimer) clearInterval(pingTimer);
        if (disposed) return;
        // 4401/4404: invalid token or session gone. Do not retry those.
        if (finished || ev.code === 4401 || ev.code === 4404 || retry >= 5) {
          setStatus("closed");
          setClosedReason((r) => r ?? "Connection to the browser was lost");
          return;
        }
        setStatus("reconnecting");
        retryTimer = setTimeout(connect, Math.min(8000, 500 * 2 ** retry++));
      };
    };

    setStatus("connecting");
    setClosedReason(null);
    connect();
    return () => {
      disposed = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (pingTimer) clearInterval(pingTimer);
      wsRef.current?.close();
      wsRef.current = null;
      if (frameUrlRef.current) URL.revokeObjectURL(frameUrlRef.current);
      frameUrlRef.current = null;
    };
  }, [sessionId, pushLog]);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  return { frame, state, status, closedReason, mode, log, clearLog: () => setLog([]), send };
}
