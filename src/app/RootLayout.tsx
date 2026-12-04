import { useRef } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";

import { useMotionRuntime, useRouteFade } from "@/shared/lib/motion";

// Wraps every route so new pages open at the top, while back/forward
// navigation restores the previous scroll position.
export function RootLayout() {
  const { pathname } = useLocation();
  const stageRef = useRef<HTMLDivElement>(null);

  useMotionRuntime();
  useRouteFade(stageRef, pathname);

  return (
    <>
      <div ref={stageRef}>
        <Outlet />
      </div>
      <ScrollRestoration />
    </>
  );
}
