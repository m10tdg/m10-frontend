import { Outlet, ScrollRestoration } from "react-router-dom";

// Wraps every route so new pages open at the top, while back/forward
// navigation restores the previous scroll position.
export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
