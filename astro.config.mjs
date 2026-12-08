// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import yaml from "@rollup/plugin-yaml";

// Resolve `site` and `base` so the same code renders correctly upstream and on
// any fork, with no per-fork edits. GitHub Pages serves a repo named
// `<owner>.github.io` at the domain root, and every other repo under the
// `<owner>.github.io/<name>/` subpath — the base must match or all absolute
// asset URLs 404. `withastro/action` builds inside the Actions job, so
// GITHUB_REPOSITORY identifies the repo. SITE_URL/BASE_PATH override for a
// custom domain; absent env (local dev) falls back to the root.
function resolveDeploy() {
  if (process.env.SITE_URL) {
    return { site: process.env.SITE_URL, base: process.env.BASE_PATH ?? "/" };
  }
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) return { site: "http://localhost:4321", base: "/" };
  const [owner, name] = repo.split("/");
  const isUserSite = name.toLowerCase() === `${owner.toLowerCase()}.github.io`;
  return {
    site: `https://${owner.toLowerCase()}.github.io`,
    base: isUserSite ? "/" : `/${name}/`,
  };
}
const { site, base } = resolveDeploy();

// https://astro.build/config
export default defineConfig({
  site,
  base,
  // Dark fenced-code blocks for docs, matching the demo terminal's palette.
  // Shiki ships with Astro, so this needs no extra dependency.
  markdown: {
    shikiConfig: { theme: "github-dark", wrap: true },
  },
  // Emits sitemap-index.xml + sitemap-0.xml from `site` above.
  integrations: [sitemap()],
  vite: {
    // Lets components `import data from '../content/landing.yaml'`.
    plugins: [yaml()],
  },
});
