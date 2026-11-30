// pages/testEnvironments/components/shared.tsx
import { useState } from "react";
import type { Locator } from "@/entities/browseEmAll";

export function ScreenshotList({ urls }: { urls: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {urls.map((u) => (
        <a key={u} href={u} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-gray-100 hover:opacity-90">
          <img src={u} alt="" className="w-full h-auto" loading="lazy" />
        </a>
      ))}
    </div>
  );
}

/** Image with click-to-zoom (opens full size in a new tab). */
export function Shot({ src, alt = "", className = "" }: { src: string | null; alt?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div className={`bg-gray-50 rounded-lg flex items-center justify-center text-xs text-gray-300 h-40 ${className}`}>—</div>;
  return (
    <a href={src} target="_blank" rel="noreferrer" className={`block rounded-lg overflow-hidden border border-gray-100 bg-gray-50 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className="w-full h-auto" onError={() => setFailed(true)} />
    </a>
  );
}

export function LocatorText({ loc }: { loc: Locator }) {
  return (
    <span className="font-mono text-[11px] break-all">
      <span className="text-blue-600">{loc.kind}</span>
      <span className="text-gray-400">=</span>
      <span className="text-gray-800">{loc.value}</span>
      {loc.scope && <span className="text-gray-400"> (in {loc.scope})</span>}
    </span>
  );
}
