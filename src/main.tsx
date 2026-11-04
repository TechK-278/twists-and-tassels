import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { loadCatalog } from "./services/catalog";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

// The admin panel loads its own data, so it doesn't wait for the shop catalogue.
const isAdmin = location.pathname.startsWith("/admin");

(isAdmin ? Promise.resolve() : loadCatalog()).then(
  () =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  () =>
    root.render(
      <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
        <div className="max-w-sm">
          <p className="font-accent text-2xl text-cocoa italic">Twists &amp; Tassels</p>
          <h1 className="mt-4 text-3xl">We couldn't load the shop</h1>
          <p className="mt-3 text-muted">Please check your internet connection and try again.</p>
          <button
            type="button"
            onClick={() => location.reload()}
            className="mt-8 h-11 rounded-full bg-cocoa px-6 text-sm text-ivory hover:bg-cocoa-dark"
          >
            Try again
          </button>
        </div>
      </main>,
    ),
);
