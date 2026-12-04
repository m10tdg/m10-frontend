// pages/testEnvironments/components/RemoteBrowser.tsx
// Interactive view of a remote browser: streamed frames + mouse/keyboard/wheel/paste forwarding.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Camera, Globe, Loader2, RotateCw, WifiOff } from "lucide-react";
import type { useRemoteSession } from "@/features/browseEmAll/useRemoteSession";
import { font, useT } from "../lib";

type Remote = ReturnType<typeof useRemoteSession>;

const SYNCABLE = new Set(["mouse", "wheel", "key", "text", "navigate", "back", "forward", "reload"]);
const MOVE_INTERVAL_MS = 40;
const WHEEL_INTERVAL_MS = 50;
const BUTTONS = ["left", "middle", "right"] as const;
const MODIFIERS = new Set(["Control", "Alt", "Shift", "Meta"]);

/**
 * True when the key press produced a character through AltGr or Option rather than
 * a shortcut: e.g. AltGr+Q → "@" (Turkish/German), Option+Q → "@" (Turkish macOS).
 * Ctrl+Alt+T or Alt+F keep their plain letter and stay shortcuts.
 */
function isComposedChar(e: React.KeyboardEvent): boolean {
  if ([...e.key].length !== 1 || e.metaKey) return false;
  if (e.getModifierState("AltGraph")) return true;
  if (!e.altKey) return false;
  const base = /^Key([A-Z])$/.exec(e.code)?.[1].toLowerCase() ?? /^Digit(\d)$/.exec(e.code)?.[1];
  return base === undefined || e.key.toLowerCase() !== base;
}

export function RemoteBrowser({ remote, readOnly = false, sync = false, label, toolbarExtra, maxHeight = "72vh", highlight = false }: {
  remote: Remote;
  readOnly?: boolean;
  /** Compare mode: input is mirrored to every browser of the group. */
  sync?: boolean;
  label?: ReactNode;
  toolbarExtra?: ReactNode;
  maxHeight?: string;
  /** Draws an accent border (e.g. recorder in selection mode). */
  highlight?: boolean;
}) {
  const t = useT();
  const { frame, state, status, closedReason, send } = remote;
  const screenRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const lastMove = useRef(0);
  const [address, setAddress] = useState("");
  const [editing, setEditing] = useState(false);
  const [focused, setFocused] = useState(false);
  /** Modifier keys forwarded as pressed down to the remote browser. */
  const heldModifiers = useRef(new Set<string>());
  /** Physical keys whose character was sent as text, so their keyup is skipped. */
  const textKeys = useRef(new Set<string>());

  const emit = (msg: Record<string, unknown> & { t: string }) => {
    if (readOnly) return;
    send(sync && SYNCABLE.has(msg.t) ? { ...msg, sync: true } : msg);
  };

  const point = (clientX: number, clientY: number) => {
    const img = imgRef.current;
    const vp = state?.viewport;
    if (!img || !vp) return null;
    const r = img.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return {
      x: Math.round(((clientX - r.left) / r.width) * vp.width),
      y: Math.round(((clientY - r.top) / r.height) * vp.height),
    };
  };

  // Wheel needs a non-passive listener so the outer page does not scroll.
  // Trackpads/wheels fire 60–120 events/s; deltas are accumulated and flushed every
  // WHEEL_INTERVAL_MS so the remote browser is not flooded with tiny scroll steps.
  const emitRef = useRef(emit);
  emitRef.current = emit;
  const pointRef = useRef(point);
  pointRef.current = point;
  useEffect(() => {
    const el = screenRef.current;
    if (!el || readOnly) return;
    let pending: { x: number; y: number; dx: number; dy: number } | null = null;
    let timer: number | null = null;
    const flush = () => {
      timer = null;
      if (!pending) return;
      const w = pending;
      pending = null;
      if (w.dx || w.dy) emitRef.current({ t: "wheel", ...w, dx: Math.round(w.dx), dy: Math.round(w.dy) });
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = pointRef.current(e.clientX, e.clientY);
      if (!p) return;
      const scale = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1;
      if (pending) {
        pending.x = p.x;
        pending.y = p.y;
        pending.dx += e.deltaX * scale;
        pending.dy += e.deltaY * scale;
      } else {
        pending = { ...p, dx: e.deltaX * scale, dy: e.deltaY * scale };
      }
      if (timer === null) timer = window.setTimeout(flush, WHEEL_INTERVAL_MS);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [readOnly]);

  const onMouse = (a: "down" | "up" | "move") => (e: React.MouseEvent) => {
    if (readOnly) return;
    if (a === "move") {
      const now = performance.now();
      if (now - lastMove.current < MOVE_INTERVAL_MS) return;
      lastMove.current = now;
    } else {
      e.preventDefault();
      screenRef.current?.focus();
    }
    const p = point(e.clientX, e.clientY);
    if (!p) return;
    emit(
      a === "move"
        ? { t: "mouse", a, ...p }
        : { t: "mouse", a, ...p, button: BUTTONS[e.button] ?? "left", clickCount: Math.max(1, Math.min(3, e.detail || 1)) },
    );
  };

  const onKey = (a: "down" | "up") => (e: React.KeyboardEvent) => {
    if (readOnly) return;
    // Let the browser fire a paste event; the text is inserted remotely.
    if (a === "down" && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") return;
    if (e.key === "Dead" || e.key === "Unidentified" || e.key === "Process") return;
    e.preventDefault();
    if (e.key === "AltGraph") return;

    // A character typed with AltGr (Windows/Linux) or Option (macOS), e.g. "@" on a
    // Turkish or German keyboard. Windows reports AltGr as Ctrl+Alt, so forwarding it
    // key by key makes the remote page see a Ctrl+Alt shortcut and type nothing.
    // Release any forwarded modifiers and insert the character as text instead.
    if (a === "down" && isComposedChar(e)) {
      for (const key of heldModifiers.current) emit({ t: "key", a: "up", key });
      heldModifiers.current.clear();
      textKeys.current.add(e.code);
      emit({ t: "text", text: e.key });
      return;
    }
    if (a === "up" && textKeys.current.delete(e.code)) return;

    if (MODIFIERS.has(e.key)) {
      if (a === "down") heldModifiers.current.add(e.key);
      // Already released above (or never pressed down remotely).
      else if (!heldModifiers.current.delete(e.key)) return;
    }
    emit({ t: "key", a, key: e.key });
  };

  // Do not leave modifiers stuck down remotely when focus leaves the screen.
  const releaseModifiers = () => {
    for (const key of heldModifiers.current) emit({ t: "key", a: "up", key });
    heldModifiers.current.clear();
    textKeys.current.clear();
  };

  const navigate = () => {
    let url = address.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    setEditing(false);
    emit({ t: "navigate", url });
  };

  const vp = state?.viewport;
  const overlay =
    status === "closed" ? (
      <div className="flex flex-col items-center gap-2 text-gray-200">
        <WifiOff style={{ width: 22, height: 22 }} />
        <span className="text-sm">{closedReason ?? t.live.ended}</span>
      </div>
    ) : !frame || status !== "open" ? (
      <div className="flex items-center gap-2 text-gray-200 text-sm">
        <Loader2 className="animate-spin" style={{ width: 16, height: 16 }} />
        {status === "reconnecting" ? t.live.reconnecting : t.live.connecting}
      </div>
    ) : null;

  const toolBtn = "w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-40 cursor-pointer disabled:cursor-default";

  return (
    <div
      className="rounded-2xl border bg-white overflow-hidden flex flex-col"
      style={{ borderColor: highlight ? "#7048E8" : "#F1F3F5", boxShadow: highlight ? "0 0 0 2px #7048E833" : undefined }}
    >
      <div className="flex items-center gap-1.5 px-2 py-2 border-b border-gray-100">
        {label && <div className="px-1.5 text-xs text-gray-600 shrink-0">{label}</div>}
        <button className={toolBtn} disabled={readOnly || status !== "open"} onClick={() => emit({ t: "back" })} title="Back">
          <ArrowLeft style={{ width: 15, height: 15 }} />
        </button>
        <button className={toolBtn} disabled={readOnly || status !== "open"} onClick={() => emit({ t: "forward" })} title="Forward">
          <ArrowRight style={{ width: 15, height: 15 }} />
        </button>
        <button className={toolBtn} disabled={readOnly || status !== "open"} onClick={() => emit({ t: "reload" })} title="Reload">
          <RotateCw style={{ width: 14, height: 14 }} />
        </button>
        <form
          className="flex-1 min-w-0 relative"
          onSubmit={(e) => {
            e.preventDefault();
            navigate();
          }}
        >
          <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" style={{ width: 13, height: 13 }} />
          <input
            value={editing ? address : state?.url ?? ""}
            disabled={readOnly || status !== "open"}
            onFocus={() => {
              setAddress(state?.url ?? "");
              setEditing(true);
            }}
            onBlur={() => setEditing(false)}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
            style={font}
            spellCheck={false}
          />
        </form>
        {state && state.tabs.length > 1 && (
          <select
            value={state.active}
            disabled={readOnly}
            onChange={(e) => send({ t: "tab", index: Number(e.target.value) })}
            className="max-w-[160px] px-2 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600"
            title={t.live.tabs}
          >
            {state.tabs.map((tab) => (
              <option key={tab.index} value={tab.index}>
                {tab.index + 1}. {tab.url.replace(/^https?:\/\//, "").slice(0, 40)}
              </option>
            ))}
          </select>
        )}
        <button className={toolBtn} disabled={status !== "open"} onClick={() => send({ t: "screenshot" })} title={t.actions.screenshot}>
          <Camera style={{ width: 15, height: 15 }} />
        </button>
        {toolbarExtra}
      </div>

      <div className="bg-gray-800 flex justify-center items-start overflow-auto" style={{ maxHeight }}>
        <div
          ref={screenRef}
          tabIndex={0}
          className="relative outline-none"
          style={{
            width: "100%",
            maxWidth: vp ? vp.width : undefined,
            aspectRatio: vp ? `${vp.width} / ${vp.height}` : "16 / 9",
            cursor: readOnly ? "default" : "crosshair",
          }}
          onMouseDown={onMouse("down")}
          onMouseUp={onMouse("up")}
          onMouseMove={onMouse("move")}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={onKey("down")}
          onKeyUp={onKey("up")}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text/plain");
            if (text) {
              e.preventDefault();
              emit({ t: "text", text });
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            releaseModifiers();
          }}
        >
          {frame && (
            <img
              ref={imgRef}
              src={frame}
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full select-none"
              style={{ objectFit: "fill", opacity: status === "open" ? 1 : 0.4 }}
            />
          )}
          {overlay && <div className="absolute inset-0 flex items-center justify-center bg-black/30">{overlay}</div>}
        </div>
      </div>
      {!readOnly && status === "open" && (
        <div className="px-3 py-1.5 text-[11px] text-gray-400 border-t border-gray-100 flex justify-between gap-2">
          <span className="truncate">{state?.title}</span>
          <span className="shrink-0">
            {focused ? `${vp?.width ?? ""}×${vp?.height ?? ""}` : t.live.clickToFocus}
          </span>
        </div>
      )}
      {readOnly && <div className="px-3 py-1.5 text-[11px] text-gray-400 border-t border-gray-100">{t.live.viewOnly}</div>}
    </div>
  );
}

export function ConsolePanel({ remote }: { remote: Remote }) {
  const t = useT();
  return (
    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm text-gray-700">{t.live.console}</h3>
        {remote.log.length > 0 && (
          <button onClick={remote.clearLog} className="text-xs text-gray-400 hover:text-gray-700 cursor-pointer">
            {t.live.clear}
          </button>
        )}
      </div>
      <div className="max-h-72 overflow-auto font-mono text-[11px]">
        {remote.log.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-gray-400" style={font}>{t.live.noConsole}</p>
        ) : (
          remote.log
            .slice()
            .reverse()
            .map((l) => (
              <div
                key={l.id}
                className={`px-4 py-1.5 border-b border-gray-50 break-words ${
                  l.level === "error" ? "text-red-600 bg-red-50/40" : l.level === "warning" ? "text-yellow-700" : "text-gray-600"
                }`}
              >
                <span className="text-gray-400 mr-2">{new Date(l.at).toLocaleTimeString()}</span>
                {l.text}
              </div>
            ))
        )}
      </div>
    </div>
  );
}
