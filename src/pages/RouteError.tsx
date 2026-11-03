import { isRouteErrorResponse, useRouteError } from "react-router-dom";

/* Fallback for unexpected rendering errors. Rendered outside the layout,
   so it uses plain anchors and needs no store/router context. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";

  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
      <div className="max-w-md">
        <p className="font-accent text-2xl text-cocoa italic">Twists &amp; Tassels</p>
        <h1 className="mt-4 text-3xl">Oops — a stitch slipped</h1>
        <p className="mt-4 text-muted">Something went wrong while loading this page. Please try again.</p>
        {import.meta.env.DEV && <pre className="mt-6 overflow-x-auto bg-ivory p-3 text-left text-xs text-danger">{message}</pre>}
        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-full bg-cocoa px-6 text-sm text-ivory hover:bg-cocoa-dark"
          >
            Reload page
          </button>
          <a href="/" className="grid h-11 place-items-center rounded-full border border-cocoa px-6 text-sm text-cocoa">
            Go home
          </a>
        </div>
      </div>
    </main>
  );
}
