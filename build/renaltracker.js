// Shared by the two builds that contain the RenalTracker pages:
//   vite.config.js               kidneyfoodguide.com, with the pages under /renaltracker/
//   vite.renaltracker.config.js  renaltracker.com, with the same pages at /
//
// Two build-time switches, both off unless set to "true" (docs/renaltracker-com-move.md says when to set them):
//   RENALTRACKER_LAUNCHED  on renaltracker.com: "Get started" and "Sign in" replace the waitlist, and search engines
//                          may list the pages.
//   RENALTRACKER_MOVED     on kidneyfoodguide.com: /renaltracker/... permanently redirects to renaltracker.com.

export const RENALTRACKER_ORIGIN = "https://renaltracker.com";

export const isOn = (value) => (value || "").trim().toLowerCase() === "true";

const BLOCK = /[ \t]*<!-- @(waitlist|launch) -->[ \t]*\n?([\s\S]*?)[ \t]*<!-- @end -->[ \t]*\n?/g;
const MARKER = /<!-- @(waitlist|launch|end) -->/;

/** Keeps the blocks for this stage and drops the others. A marker without its pair stops the build. */
export function pickStage(html, launched) {
  const picked = html.replace(BLOCK, (_, stage, content) => {
    if (MARKER.test(content)) throw new Error(`A <!-- @${stage} --> block is missing its <!-- @end -->`);
    return (stage === "launch") === launched ? content : "";
  });
  const stray = picked.match(MARKER);
  if (stray) throw new Error(`Unmatched ${stray[0]}`);
  return picked;
}

/** "/renaltracker/privacy/" becomes "/privacy/": on renaltracker.com the pages are at the root. */
export const toRootPaths = (html) => html.replace(/\b(href|src)="\/renaltracker\//g, '$1="/');

/** The images a page uses, so the RenalTracker site ships those and not the book site's files. */
export const usedImages = (html) => [...new Set([...html.matchAll(/\b(?:href|src)="(\/images\/[^"]+)"/g)].map((m) => m[1]))];

export const htmlPlugin = (name, transform) => ({
  name,
  transformIndexHtml: { order: "pre", handler: transform },
});

/** Settings for `serve`, which reads serve.json from the folder it serves. */
export const serveConfigPlugin = (config) => ({
  name: "serve-config",
  apply: "build",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "serve.json", source: JSON.stringify(config, null, 2) + "\n" });
  },
});

export const movedRedirects = {
  redirects: [
    { source: "/renaltracker", destination: `${RENALTRACKER_ORIGIN}/`, type: 301 },
    { source: "/renaltracker/:path*", destination: `${RENALTRACKER_ORIGIN}/:path*`, type: 301 },
  ],
};
