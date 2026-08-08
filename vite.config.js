import { defineConfig } from "vite";

// The fixture dataset doubles as the dev/build content root: everything in
// fixtures/ is served at / in dev and copied verbatim into dist/. A real
// deployment replaces this with its own content directory — the engine only
// ever asks for /config.json (or whatever ?config= points at).
export default defineConfig({
  publicDir: "fixtures",
});
