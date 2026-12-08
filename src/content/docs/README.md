<!--
SPDX-FileCopyrightText: Advanced Micro Devices, Inc.
SPDX-License-Identifier: Apache-2.0
-->

# Docs content

Each `*.md` file here becomes a page at `/docs/<filename>` and an entry in the
docs sidebar. This README is ignored — only files with the frontmatter below are
rendered (it would fail the build otherwise).

## Add a doc

Create `src/content/docs/<slug>.md` with frontmatter:

```markdown
---
title: "Page title"
description: "One-sentence summary, used for the sidebar and <meta> tags."
order: 10
---

# Page title

Body in GitHub-flavored markdown…
```

- `title` and `description` are required; a missing field fails the build.
- `order` sorts the sidebar (lower first); it defaults to `100`.
- Fenced code blocks render dark, matching the demo terminal.

## Linking to another doc

Use a **relative** link so it resolves whether the site is served at the domain
root or under a `/<repo>/` project subpath (forks): from one doc to another, that
is `../<other-slug>/`. Avoid root-absolute `/docs/...` links in markdown bodies —
Astro does not add the base prefix to them, so they break on a fork.
