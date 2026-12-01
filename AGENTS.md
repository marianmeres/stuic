# STUIC - Agent Guide

> Svelte 5 + Tailwind CSS v4 component library with centralized design tokens.

---

## Quick Reference

|            | Command          |
| ---------- | ---------------- |
| **Dev**    | `npm run dev`    |
| **Build**  | `npm run build`  |
| **Test**   | `npm run test`   |
| **Check**  | `npm run check`  |
| **Lint**   | `npm run lint`   |
| **Format** | `npm run format` |

**Stack:** Svelte 5 (runes) · Tailwind CSS v4 · SvelteKit (library mode) · Vite

**Ports:** dev server on `21230` (`DEV_PORT` overrides), `preview` on `21231`. Both are strict: a
taken port stops the server instead of moving it. Vitest's browser server keeps its own non-strict
port.

---

## Project Structure

```
src/lib/
├── components/     # 84 component directories
├── actions/        # 16 Svelte actions (use: directives)
├── attachments/    # Svelte attachments ({@attach} — preferred for new DOM helpers)
├── utils/          # 58 utility modules (51 on the barrel)
├── icons/          # Icon re-exports from @marianmeres/icons-fns
├── css/            # CSS-only presets (ratio-locked frame / letterbox)
├── index.css       # Centralized CSS imports
└── index.ts        # Main exports
```

> **Actions vs attachments:** for new DOM-enhancement helpers prefer a Svelte
> [attachment](https://svelte.dev/docs/svelte/@attach) (`{@attach}`, since Svelte 5.29) over a
> `use:` action — they are reactive, composable, and forwardable through components. Put new
> attachments in `src/lib/attachments/` (export from its `index.ts`). The existing `actions/`
> are kept as-is for back-compat; no need to migrate them.

Theme CSS files are not bundled in this package — they're provided by `@marianmeres/design-tokens/css/*.css` (54 themes) and imported by `src/lib/index.css`.

---

## Critical Conventions

### DO NOT

1. Use abbreviated CSS var names (`--stuic-lib-bg` wrong → `--stuic-list-item-button-bg`)
2. Use `-dark` suffix (use `:root.dark {}` selector instead)
3. Put state before property (`--stuic-button-hover-bg` wrong → `--stuic-button-bg-hover`)
4. Use Svelte 4 syntax (`export let`, `$:`) — use runes (`$props()`, `$derived()`)
5. Create components without `unstyled`, `class`, `el` props
6. Use `dark:` Tailwind prefix when CSS vars handle dark mode
7. Import CSS inside components — centralize in `src/lib/index.css`
   (**exception:** subpath-export components with optional peer deps — `MarkdownEditor`,
   `CommentInput`, `TrendChart` — import their own `index.css` locally so their styles
   don't ship to barrel-only consumers. Enforced by `src/lib/barrel-optional-peers.test.ts`.)
8. Declare component tokens at `:root` that reference shared structural tokens (use fallback pattern instead)
9. Use a raw intent color as text (`color: var(--stuic-color-destructive)`). The raw intent
   is a fill; intent-colored text and glyphs read `--stuic-color-surface-{intent}-foreground`
   (see [Theming](./docs/domains/theming.md)). Enforced by `src/lib/intent-text.test.ts`.
10. Read an `info` token (`--stuic-color-info*`, `--stuic-color-surface-info*`) without a
    fallback. `info` is optional in a theme schema, so a theme may have none of them; fall
    back to the `primary` token of the same role. Type an `intent` prop as `IntentKey`
    (`IntentColorKey | "info"`), not `IntentColorKey`. Also enforced by
    `src/lib/intent-text.test.ts`.

### CSS Variable Pattern

```
--stuic-{component}-{element?}-{property}-{state?}
```

### Shared Structural Tokens

Global tokens that control cross-component visual properties. Defined in `src/lib/index.css`:

| Token                         | Default            | Purpose                                                          |
| ----------------------------- | ------------------ | ---------------------------------------------------------------- |
| `--stuic-radius`              | `var(--radius-md)` | Element-level radius (inputs, badges, list items)                |
| `--stuic-radius-button`       | `var(--radius-md)` | Button-specific radius (independent from general elements)       |
| `--stuic-radius-container`    | `var(--radius-lg)` | Container-level radius (cards, modals, dropdowns)                |
| `--stuic-shadow`              | `var(--shadow-sm)` | Default resting shadow                                           |
| `--stuic-shadow-hover`        | `var(--shadow-md)` | Hover/elevated shadow                                            |
| `--stuic-shadow-overlay`      | `var(--shadow-lg)` | Overlays (dropdowns, notifications)                              |
| `--stuic-shadow-dialog`       | `var(--shadow-xl)` | Dialogs/modals                                                   |
| `--stuic-border-width`        | `1px`              | Default border width                                             |
| `--stuic-border-width-button` | `1px`              | Button-specific border width (independent from general elements) |
| `--stuic-transition`          | `150ms`            | Default transition duration                                      |

**When creating new components**, use the fallback pattern at CSS usage sites:

```css
/* CORRECT: fallback resolved at element level — scoped overrides work */
.stuic-my-component {
	border-radius: var(--stuic-my-component-radius, var(--stuic-radius));
	box-shadow: var(--stuic-my-component-shadow, var(--stuic-shadow));
	border-width: var(--stuic-my-component-border-width, var(--stuic-border-width));
	transition: background var(--stuic-my-component-transition, var(--stuic-transition));
}
```

```css
/* WRONG: :root declarations resolve eagerly — scoped overrides on child elements are ignored */
:root {
	--stuic-my-component-radius: var(--stuic-radius); /* DO NOT DO THIS */
}
```

**Element vs Button vs Container classification:**

- **Element** (`--stuic-radius`): inputs, badges, list items, checkboxes, tabs — interactive controls
- **Button** (`--stuic-radius-button`): buttons, split buttons, button groups — allows rounded buttons even with flat elements
- **Container** (`--stuic-radius-container`): cards, modals, dropdowns, notifications, accordions — content wrappers

**Tier tokens vs component tokens — the mirrored names.** Tier tokens (the table above) are
`--stuic-{property}-{tier}` and ARE declared in `src/lib/index.css`. Component tokens are the
transposition, `--stuic-{component}-{property}`, and are NEVER declared — they exist only as
the first argument of a `var()` fallback:

```css
border-radius: var(--stuic-button-radius, var(--stuic-radius-button));
/*                 ^ component token (3)  ^ tier token (2) */
```

So `--stuic-radius-button` applies to Button, SplitButton and ButtonGroupRadio, while
`--stuic-button-radius` applies to Button alone. Same for `--stuic-border-width-button` vs
`--stuic-button-border-width`. `button` is the only tier name that is also a component name,
so it is the only confusable pair — do not "fix" one into the other.

---

## Before Making Changes

- [ ] Check existing patterns in similar components
- [ ] Follow centralized CSS import pattern
- [ ] Run `npm run build` to verify
- [ ] Test both light and dark modes
- [ ] Verify `--stuic-color-primary` changes cascade

---

## Documentation Index

### Core Docs

- [Architecture](./docs/architecture.md) — System design, data flow
- [Conventions](./docs/conventions.md) — Code standards, patterns
- [Tasks](./docs/tasks.md) — Common procedures
- [Testing](./docs/testing.md) — What we test, what we don't, the two-project split
- [Component test conventions](./docs/testing-components.md) — How to write a `*.svelte.test.ts`

### Domain Docs

- [Components](./docs/domains/components.md) — 84 component directories, Props pattern, snippets
- [Theming](./docs/domains/theming.md) — CSS tokens, dark mode, themes
- [CSS presets](./docs/domains/css-presets.md) — ratio-locked frame (letterbox), safe-area, scrollbar
- [Actions](./docs/domains/actions.md) — 16 Svelte directives
- [Attachments](./docs/domains/attachments.md) — `{@attach}` DOM helpers (preferred for new ones)
- [Utils](./docs/domains/utils.md) — 58 utility modules

### Reference

- [Design Tokens Manual](./docs/DESIGN_TOKENS_MANUAL.md) — Token philosophy
- [Tailwind v4 Variables](./docs/TAILWIND_V4_CSS_VARIABLES.md) — CSS variable reference
- [Ratio-Locked Frame](./docs/RATIO_LOCKED_FRAME.md) — Letterbox recipes + the measured gotcha list

---

## Key Files

| File                                   | Purpose                                        |
| -------------------------------------- | ---------------------------------------------- |
| `src/lib/index.css`                    | CSS entry point                                |
| `src/lib/index.ts`                     | JS entry point                                 |
| `src/lib/utils/design-tokens.ts`       | Re-exports from `@marianmeres/design-tokens`   |
| `@marianmeres/design-tokens/css/*.css` | Theme CSS files (54 themes, `--stuic-` prefix) |
| `src/lib/components/Button/`           | Reference component                            |

---

## Svelte MCP Server

You have access to the Svelte MCP server providing comprehensive Svelte 5 documentation.
This is a **component library**, not a SvelteKit application — skip SvelteKit-specific guidance (routing, load functions, hooks, adapters, etc.).

### Available Tools

1. **list-sections**: Call FIRST to discover available documentation sections.
2. **get-documentation**: Fetch full docs for specific sections (runes, lifecycle, snippets, etc.).
3. **svelte-autofixer**: Validate Svelte code for correctness — always run before finalizing component changes.
4. **playground-link**: Generate a Svelte Playground link — only after user confirms they want one.
