# Pill

A small rounded inline element for tags, badges, status indicators, and filter chips. Polymorphic (renders as `<span>`, `<a>`, or `<button>` depending on props), with optional dismiss button, status dot, and content slots.

## Props

| Prop            | Type                                                                         | Default     | Description                                                           |
| --------------- | ---------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------- |
| `intent`        | `"primary" \| "accent" \| "destructive" \| "warning" \| "success" \| "info"` | -           | Semantic color intent                                                 |
| `variant`       | `"solid" \| "outline" \| "ghost" \| "soft" \| "link"`                        | `"soft"`    | Visual variant (how colors are applied)                               |
| `size`          | `"sm" \| "md" \| "lg"`                                                       | `"md"`      | Pill size                                                             |
| `muted`         | `boolean`                                                                    | `false`     | Reduce emphasis (lower opacity)                                       |
| `active`        | `boolean`                                                                    | `false`     | Selected/active state (filter-chip behavior)                          |
| `roundedFull`   | `boolean`                                                                    | `true`      | Fully rounded corners (9999px). Set `false` to use the element radius |
| `block`         | `boolean`                                                                    | `false`     | Render as block-level flex (full width). `inline-flex` by default     |
| `unstyled`      | `boolean`                                                                    | `false`     | Skip all default styling                                              |
| `href`          | `string`                                                                     | -           | Render as `<a>` with this URL                                         |
| `target`        | `string`                                                                     | -           | Link target (only when `href` is set)                                 |
| `onclick`       | `(e: MouseEvent) => void`                                                    | -           | Render as `<button>` with this handler (when no `href`)               |
| `disabled`      | `boolean`                                                                    | -           | Disabled state (interactive variants only)                            |
| `dismissible`   | `boolean`                                                                    | `false`     | Show built-in X dismiss button                                        |
| `ondismiss`     | `(e: MouseEvent) => void`                                                    | -           | Called when X is clicked. Stops propagation                           |
| `dismissLabel`  | `string`                                                                     | `"Dismiss"` | Accessible name of the X dismiss button                               |
| `dot`           | `boolean`                                                                    | `false`     | Status dot rendered before content                                    |
| `contentBefore` | `THC`                                                                        | -           | Content rendered before children                                      |
| `contentAfter`  | `THC`                                                                        | -           | Content rendered after children                                       |
| `el`            | `HTMLElement`                                                                | -           | Element reference (bindable)                                          |
| `class`         | `string`                                                                     | -           | Additional CSS classes                                                |

## Element Resolution

| Condition                 | Element                                              |
| ------------------------- | ---------------------------------------------------- |
| Default                   | `<span>`                                             |
| `href` set                | `<a>`                                                |
| `onclick` set (no `href`) | `<button>`                                           |
| `dismissible` set         | `<span>` wrapper containing main element + X sibling |

## Usage

### Intent x Variant

```svelte
<script lang="ts">
	import { Pill } from "@marianmeres/stuic";
</script>

<Pill intent="primary">primary</Pill>
<Pill intent="success" variant="solid">success</Pill>
<Pill intent="destructive" variant="outline">destructive</Pill>
<Pill intent="warning" variant="ghost">warning</Pill>
<Pill intent="accent" variant="link">accent</Pill>
```

A theme gives each intent two color pairings, and the variant picks one:

| Variant                    | Background         | Text                          |
| -------------------------- | ------------------ | ----------------------------- |
| `solid`                    | `{intent}`         | `{intent}-foreground`         |
| `soft` (default)           | `surface-{intent}` | `surface-{intent}-foreground` |
| `outline`, `ghost`, `link` | transparent        | `surface-{intent}-foreground` |

The raw intent color is a fill: a theme picks it to carry `{intent}-foreground`, not to be
read as text. So the four variants with intent-colored text draw it in
`--stuic-color-surface-{intent}-foreground`, which a theme derives to stay legible on the tint
and on the page. That makes the token load-bearing for a theme author. `outline` keeps its
border, and the status dot its fill, in the raw intent. `link` has no background to mark hover
and pressed on, so its text steps toward `--stuic-color-foreground` instead. Without an
`intent`, every variant uses the neutral role colors.

`info` is the quiet semantic intent, for neutral information (a planned job, a notice). It is
optional in a theme schema; under a theme without it an `info` pill draws as `primary`.

### Sizes

```svelte
<Pill size="sm">Small</Pill>
<Pill size="md">Medium</Pill>
<Pill size="lg">Large</Pill>
```

### Polymorphic

```svelte
<!-- Plain inline marker (span) -->
<Pill intent="primary">tag</Pill>

<!-- Anchor link -->
<Pill intent="accent" href="/profile">Profile</Pill>

<!-- Button -->
<Pill intent="success" onclick={() => console.log("clicked")}>Click me</Pill>
```

### Status Dot

```svelte
<Pill intent="success" dot>Online</Pill>
<Pill intent="warning" dot>Idle</Pill>
<Pill intent="destructive" dot>Offline</Pill>
```

### Dismissible

```svelte
<script lang="ts">
	let tags = $state(["svelte", "tailwind", "stuic"]);
</script>

{#each tags as tag (tag)}
	<Pill
		intent="primary"
		dismissible
		ondismiss={() => (tags = tags.filter((x) => x !== tag))}
	>
		{tag}
	</Pill>
{/each}
```

`dismissible` works alongside `onclick` and `href` — the X button stops propagation so the parent click/navigation only fires for clicks outside the X.

To truncate an over-long label, cap the pill (e.g. `class="max-w-full"`) and wrap the label in a span with `min-width: 0; overflow: hidden; text-overflow: ellipsis` — the pill is a flex row, so a bare text node would never shrink. This works the same with and without `onclick`/`href`.

### Filter Chips (active state)

```svelte
<script lang="ts">
	let filters = $state(new Set<string>());
	function toggle(f: string) {
		filters.has(f) ? filters.delete(f) : filters.add(f);
		filters = new Set(filters);
	}
</script>

{#each ["new", "popular", "in-stock"] as opt}
	<Pill
		intent="primary"
		variant="outline"
		active={filters.has(opt)}
		onclick={() => toggle(opt)}
	>
		{opt}
	</Pill>
{/each}
```

### Icons via contentBefore / contentAfter

```svelte
<Pill intent="success" contentBefore={{ html: iconCheck() }}>Verified</Pill>
<Pill intent="primary" contentAfter={{ html: iconArrowRight() }}>Next</Pill>
```

`contentBefore` and `contentAfter` accept any `THC` value (string, `{ html }`, `{ text }`, component, snippet).

### Block (full width)

```svelte
<Pill intent="primary" block>Block-level pill</Pill>
```

### Custom Styling

```svelte
<!-- Override radius inline -->
<Pill intent="primary" style="--stuic-pill-radius: 4px;">Squared</Pill>

<!-- Disable rounded-full default for element-radius -->
<Pill intent="primary" roundedFull={false}>Element radius</Pill>

<!-- Unstyled for full control -->
<Pill
	unstyled
	class="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full"
>
	Custom
</Pill>
```

## CSS Variables

### Component Tokens

| Variable                    | Default                | Description                                             |
| --------------------------- | ---------------------- | ------------------------------------------------------- |
| `--stuic-pill-radius`       | `--stuic-radius`       | Border radius (overridden to `9999px` by `roundedFull`) |
| `--stuic-pill-font-family`  | `--font-sans`          | Font family                                             |
| `--stuic-pill-font-weight`  | `--font-weight-medium` | Font weight                                             |
| `--stuic-pill-transition`   | `--stuic-transition`   | Transition duration                                     |
| `--stuic-pill-border-width` | `--stuic-border-width` | Border width                                            |
| `--stuic-pill-ring-width`   | `2px`                  | Focus ring width                                        |
| `--stuic-pill-ring-color`   | `--stuic-color-ring`   | Focus ring color                                        |
| `--stuic-pill-gap`          | `0.375rem`             | Gap between dot/before/children/after/dismiss           |
| `--stuic-pill-dot-size`     | `0.5rem`               | Status dot diameter                                     |

### Dismiss Button Tokens

| Variable                         | Default                                             | Description                                                         |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------- |
| `--stuic-pill-dismiss-min-size`  | `1.5rem`                                            | Touch-target floor for the X button (its square never gets smaller) |
| `--stuic-pill-dismiss-icon-size` | `1.125em`                                           | Size of the X glyph box (relative to the pill font size)            |
| `--stuic-pill-dismiss-bg-hover`  | `color-mix(in srgb, currentColor 12%, transparent)` | Hover background of the whole X square                              |
| `--stuic-pill-dismiss-bg-active` | `color-mix(in srgb, currentColor 20%, transparent)` | Pressed background of the whole X square                            |

### Size Tokens

Each size (sm, md, lg) has corresponding tokens:

- `--stuic-pill-padding-x-{size}`
- `--stuic-pill-padding-y-{size}`
- `--stuic-pill-font-size-{size}`
- `--stuic-pill-min-height-{size}`

Dismissible pills override `padding-y` and `padding-inline-end` to `0`: the X button is a
full-height square (side = the pill's `min-height`, floored at `--stuic-pill-dismiss-min-size`)
sitting flush with the pill's end edge, and the whole square is the hover/press surface — not just
the glyph. Its corners inherit the pill radius, so on rounded pills the hover surface is the end cap.

### Intent Color Tokens

Pill reuses the global intent palette:

```css
:root {
	--stuic-color-primary: ...;
	--stuic-color-primary-hover: ...;
	--stuic-color-primary-foreground: ...;
	/* + accent, destructive, warning, success, info */
}
```

The `soft`, `outline`, `ghost` and `link` variants also read
`--stuic-color-surface-{intent}` and `--stuic-color-surface-{intent}-foreground`. A
`@marianmeres/design-tokens` theme derives both from the intent at `:root`, so a `:root`
override of the intent reaches them. A local override does not, because the derived tokens
are already computed above it (the same goes for `-hover` and `-active`). Set them alongside:

```svelte
<Pill
	intent="primary"
	style="--stuic-color-primary: hotpink; --stuic-color-surface-primary: mistyrose; --stuic-color-surface-primary-foreground: mediumvioletred;"
>
	Custom Pink
</Pill>
```

A theme without the `surface-{intent}` tokens falls back to the raw intent color.

## Data Attributes

The component uses data attributes for styling:

- `data-intent` - intent value
- `data-variant` - variant value
- `data-size` - size value
- `data-muted` - present when `muted`
- `data-active` - present when `active`
- `data-rounded-full` - present when `roundedFull`
- `data-block` - present when `block`
- `data-with-dot` - present when `dot`
- `data-dismissible` - present when `dismissible`
- `data-interactive` - present on `<a>` / `<button>` non-dismissible variants
