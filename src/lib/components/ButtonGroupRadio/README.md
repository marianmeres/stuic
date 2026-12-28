# ButtonGroupRadio

A radio button group styled as a segmented button toggle. Supports keyboard navigation and async validation.

## Props

| Prop                | Type                                           | Default | Description                                       |
| ------------------- | ---------------------------------------------- | ------- | ------------------------------------------------- |
| `options`           | `(string \| FieldRadiosOption)[]`              | -       | Array of options                                  |
| `value`             | `string`                                       | -       | Selected value (bindable)                         |
| `activeIndex`       | `number`                                       | -       | Selected index (bindable)                         |
| `size`              | `"sm" \| "md" \| "lg" \| string`               | `"md"`  | Button size                                       |
| `disabled`          | `boolean`                                      | `false` | Disable all buttons                               |
| `tabindex`          | `number`                                       | `0`     | Tab index for active button                       |
| `class`             | `string`                                       | -       | CSS classes for container                         |
| `classButton`       | `string`                                       | -       | CSS classes for all buttons                       |
| `classButtonActive` | `string`                                       | -       | CSS classes for active button                     |
| `style`             | `string`                                       | -       | Inline styles for container                       |
| `onButtonClick`     | `(index, coll) => Promise<boolean> \| boolean` | -       | Async validation hook (return `false` to prevent) |
| `buttonProps`       | `(index, coll) => Record<string, any>`         | -       | Dynamic props per button                          |
| `aria-label`        | `string`                                       | -       | Accessible name of the radiogroup (see below)     |
| `el`                | `HTMLDivElement`                               | -       | The radiogroup element (bindable)                 |
| `tooltip`           | `TooltipConfig`                                | -       | Tooltip configuration                             |

## Option Format

```ts
// Simple string
'Option A'

// Or object
{
  label: 'Option A',
  value: 'a',       // optional, defaults to label
  disabled: true    // optional, disables just this option
}
```

### Disabling individual options

Set `disabled: true` on any option to make it non-interactive. Disabled options
can't be clicked or activated and are skipped by keyboard arrow navigation. To
disable the whole group instead, use the top-level `disabled` prop.

```svelte
<ButtonGroupRadio
	options={[
		{ label: "Free", value: "free" },
		{ label: "Pro", value: "pro" },
		{ label: "Enterprise", value: "enterprise", disabled: true },
	]}
	bind:value={plan}
/>
```

## Usage

### Basic

```svelte
<script lang="ts">
	import { ButtonGroupRadio } from "@marianmeres/stuic";

	let selected = $state("monthly");
</script>

<ButtonGroupRadio options={["daily", "weekly", "monthly"]} bind:value={selected} />

<p>Selected: {selected}</p>
```

### With Object Options

```svelte
<script lang="ts">
	let plan = $state("pro");
</script>

<ButtonGroupRadio
	options={[
		{ label: "Free", value: "free" },
		{ label: "Pro", value: "pro" },
		{ label: "Enterprise", value: "enterprise" },
	]}
	bind:value={plan}
/>
```

### With Async Validation

```svelte
<script lang="ts">
	let value = $state("a");
</script>

<ButtonGroupRadio
	options={["a", "b", "c"]}
	bind:value
	onButtonClick={async (index, coll) => {
		// Return false to prevent selection
		if (index === 2) {
			alert("Option C is disabled");
			return false;
		}
	}}
/>
```

### Icon-only options

Labels are rendered as HTML, so an icon's SVG string is a valid label. Two things then
need a name from somewhere else: each radio (via `buttonProps`, which reaches `Button`'s
`aria-label` and `tooltip`) and the group itself (via `aria-label` — by default the group
is labelled by its active option's content, which for an icon is empty).

```svelte
<script lang="ts">
	import { ButtonGroupRadio, iconList, iconListOrdered } from "@marianmeres/stuic";

	const styles = [
		{ value: "bulleted", label: iconList({ size: 16 }), name: "Bulleted" },
		{ value: "numbered", label: iconListOrdered({ size: 16 }), name: "Numbered" },
	];
	let listStyle = $state("bulleted");
</script>

<ButtonGroupRadio
	options={styles}
	bind:value={listStyle}
	aria-label="List style"
	buttonProps={(i) => ({ "aria-label": styles[i].name, tooltip: styles[i].name })}
	class="w-auto"
/>
```

[`ColorSchemeSwitcher`](../ColorScheme/) is this pattern, shipped: a System / Light / Dark
group wired to the `ColorScheme` runtime.

### Custom Styling

```svelte
<!-- Override component tokens inline -->
<ButtonGroupRadio
	options={["One", "Two", "Three"]}
	style="--stuic-button-group-radius: 9999px;"
/>

<!-- Override via Tailwind classes -->
<ButtonGroupRadio
	options={["One", "Two", "Three"]}
	class="bg-slate-100 border-slate-300"
	classButton="font-semibold"
	classButtonActive="bg-indigo-600 text-white"
/>
```

## Wrapping

Options that do not fit on one line continue on the next one, inside the group, so a group
with many options is never wider than its parent. (A single label wider than the whole group
still overflows: labels do not break.)

In a flex row the group also gives way to content beside it that can shrink, such as a long
heading, and may wrap there although the row has room for it on one line. `flex-nowrap` keeps
it on one line, whatever the width:

```svelte
<div class="flex items-center gap-4">
	<h1>A long heading that wraps instead of the group</h1>
	<ButtonGroupRadio options={["Day", "Week", "Month"]} class="w-auto flex-nowrap" />
</div>
```

The container's corner radius is capped a little above half of one row's height, so that one
row is a full pill under the default `9999px` and a wrapped group is a rounded box. The cap
follows `--stuic-button-group-button-min-height`: for options taller than the default (two
lines of text, an icon above a label), raise that token and the pill is full again.

## Short options

The container's two paddings are equal in every size, so an option at either end sits as far
from the side as from the top and bottom. Set both when you change one, or a round option is
off-centre in the group's rounded end.

An option of text alone is never narrower than
`--stuic-button-group-button-min-height`. A very short one is therefore a circle under the
default radius: a single character in any size, a two-letter language code at `size="sm"` in
14px text. Anything wider is as wide as its text and padding need:

```svelte
<ButtonGroupRadio options={["EN", "SK", "DE"]} size="sm" class="w-auto text-sm" />
```

Options with markup in their label (an icon, for one) are not held to that width. For circles
there, set a `min-width` and a smaller padding with `classButton`. Do that for icons only: an
explicit `min-width` lets a flex item shrink below its text, so long labels would be squeezed
instead of wrapping.

## Keyboard Navigation

- **Arrow Left/Up**: Select previous option
- **Arrow Right/Down**: Select next option

## CSS Variables

All tokens below are **declared** in the component's `:root`. That means a `:root` override
or a `style` prop override both work, but the `var(--token, <fallback>)` fallbacks visible in
`index.css` never fire — the defaults are the `:root` values listed here.

### Component Tokens

| Variable                                 | Default                   | Description                                    |
| ---------------------------------------- | ------------------------- | ---------------------------------------------- |
| `--stuic-button-group-radius`            | `9999px`                  | Corner radius, capped on the container (below) |
| `--stuic-button-group-padding-x`         | `3px`                     | Container horizontal padding                   |
| `--stuic-button-group-padding-y`         | `3px`                     | Container vertical padding                     |
| `--stuic-button-group-gap`               | `0.25rem`                 | Gap between buttons                            |
| `--stuic-button-group-border-width`      | `1px`                     | Container border width                         |
| `--stuic-button-group-ring-width`        | `4px`                     | Focus ring width                               |
| `--stuic-button-group-ring-color`        | `var(--stuic-color-ring)` | Focus ring color                               |
| `--stuic-button-group-button-padding-x`  | `0.75rem`                 | Button horizontal padding                      |
| `--stuic-button-group-button-padding-y`  | `0.375rem`                | Button vertical padding                        |
| `--stuic-button-group-button-min-height` | `2.25rem`                 | Button min height (36px)                       |
| `--stuic-button-group-transition`        | `var(--stuic-transition)` | Transition duration (not declared — fallback)  |

`--stuic-button-group-radius` has to be one length or percentage, not a value per corner,
and `--stuic-button-group-button-min-height` a length with a unit (`0px`, not `0`): the
container's radius is calculated from the two (see [Wrapping](#wrapping)). The same goes for
`--stuic-button-group-button-padding-x`, which the least width of a
[short option](#short-options) is calculated from.

`--stuic-button-group-transition` is the one exception: it is _not_ declared, so it resolves
through its usage-site fallback to `--stuic-transition`.

### Color Tokens

| Variable                                        | Default                                   | Description                      |
| ----------------------------------------------- | ----------------------------------------- | -------------------------------- |
| `--stuic-button-group-bg`                       | `var(--stuic-color-muted)`                | Container background             |
| `--stuic-button-group-text`                     | `var(--stuic-color-muted-foreground)`     | Container text color             |
| `--stuic-button-group-border`                   | `var(--stuic-input-border)`               | Container border color           |
| `--stuic-button-group-border-focus`             | `var(--stuic-color-primary)`              | Container border on focus-within |
| `--stuic-button-group-button-bg`                | `transparent`                             | Inactive button background       |
| `--stuic-button-group-button-text`              | `var(--stuic-color-muted-foreground)`     | Inactive button text             |
| `--stuic-button-group-button-bg-hover`          | `transparent`                             | Inactive button hover background |
| `--stuic-button-group-button-text-hover`        | `var(--stuic-color-foreground)`           | Inactive button hover text       |
| `--stuic-button-group-button-bg-active`         | `var(--stuic-color-surface-1)`            | Active button background         |
| `--stuic-button-group-button-text-active`       | `var(--stuic-color-surface-1-foreground)` | Active button text               |
| `--stuic-button-group-button-bg-active-hover`   | `var(--stuic-color-surface-1)`            | Active button hover background   |
| `--stuic-button-group-button-text-active-hover` | `var(--stuic-color-surface-1-foreground)` | Active button hover text         |

### Size Variants

`size` sets `data-size` on the container, which re-declares a subset of the tokens above.
`md` is the `:root` default; `sm` and `lg` override these:

| Token                                    | `sm`       | `md` (default) | `lg`       |
| ---------------------------------------- | ---------- | -------------- | ---------- |
| `--stuic-button-group-padding-x`         | `2px`      | `3px`          | `6px`      |
| `--stuic-button-group-padding-y`         | `2px`      | `3px`          | `6px`      |
| `--stuic-button-group-gap`               | `0.125rem` | `0.25rem`      | `0.375rem` |
| `--stuic-button-group-button-padding-x`  | `0.5rem`   | `0.75rem`      | `1rem`     |
| `--stuic-button-group-button-padding-y`  | `0.375rem` | `0.375rem`     | `0.625rem` |
| `--stuic-button-group-button-min-height` | `2.25rem`  | `2.25rem`      | `3rem`     |
| overall height                           | 42px       | 44px           | 62px       |

Because the size variants declare these on the container itself, they beat the inherited
`:root` values — but an inline `style` on the same element still wins over both.

### Customization Examples

```css
/* Global override */
:root {
	--stuic-button-group-radius: 0px;
	--stuic-button-group-button-bg-active: var(--stuic-color-accent);
	--stuic-button-group-button-text-active: var(--stuic-color-accent-foreground);
}
```

```svelte
<!-- Local override via style prop -->
<ButtonGroupRadio
	options={["A", "B", "C"]}
	style="--stuic-button-group-radius: 9999px; --stuic-button-group-button-bg-active: #10b981;"
/>
```

## Data Attributes

The container uses:

- `data-size` - The size value (`sm`, `md`, `lg`)

The inner buttons use:

- `aria-checked` - `true` when selected (used for active state styling)
- `role="radio"` - Accessibility role
