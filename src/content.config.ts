// SPDX-FileCopyrightText: Advanced Micro Devices, Inc.
// SPDX-License-Identifier: Apache-2.0
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Docs collection: drop a markdown file in src/content/docs/ with the
// frontmatter below and it renders at /docs/<filename>. Frontmatter is
// validated at build time, so a missing title/description fails the build
// rather than shipping a broken page. `order` sorts the sidebar; lower first.
const docs = defineCollection({
  loader: glob({
    pattern: ["**/*.md", "!README.md"],
    base: "./src/content/docs",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(100),
  }),
});

export const collections = { docs };
