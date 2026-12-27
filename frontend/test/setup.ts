import { afterEach } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Gives the tests a browser-like page to render into, with Bun's own network
// classes, because the page's don't stream
const { fetch, Response, TextDecoderStream, AbortController, AbortSignal } =
  globalThis;
GlobalRegistrator.register({ url: "http://localhost:3000/" });
Object.assign(globalThis, {
  ...{ fetch, Response, TextDecoderStream, AbortController, AbortSignal },
});

const { cleanup } = await import("@testing-library/react");
afterEach(cleanup);
