// SPDX-FileCopyrightText: Advanced Micro Devices, Inc.
// SPDX-License-Identifier: Apache-2.0

// Join a root-relative public asset path onto the configured base path so
// hardcoded `/foo` references resolve correctly whether the site is served at
// the domain root or under a `/<repo>/` project subpath. Astro auto-prefixes
// `base` onto bundled/imported assets but not onto literal `src`/`href`
// strings in markup, so those paths must be routed through this helper.
// `import.meta.env.BASE_URL` mirrors `base` from astro.config and is always
// "/"-terminated.
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}
