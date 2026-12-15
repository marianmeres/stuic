# TabbedMenu

A tab navigation component, horizontal or vertical, built on semantic `ul/li` markup with ARIA accessibility support.

## Usage

```svelte
<script>
	import { TabbedMenu } from "@marianmeres/stuic";

	let activeTab = $state("tab1");

	const items = [
		{ id: "tab1", label: "First Tab" },
		{ id: "tab2", label: "Second Tab" },
		{ id: "tab3", label: "Third Tab", disabled: true },
	];
</script>

<TabbedMenu {items} bind:value={activeTab} />

<!-- The tabs in a column -->
<TabbedMenu {items} bind:value={activeTab} orientation="vertical" />
```

## Props

| Prop                  | Type                             | Default        | Description                                   |
| --------------------- | -------------------------------- | -------------- | --------------------------------------------- |
| `items`               | `TabbedMenuItem[]`               | required       | Array of tab items                            |
| `value`               | `string \| number`               | `undefined`    | Active tab id (bindable)                      |
| `disabled`            | `boolean`                        | `false`        | Disable all tabs                              |
| `onSelect`            | `(item: TabbedMenuItem) => void` | `undefined`    | Callback when tab is selected                 |
| `orientation`         | `"horizontal" \| "vertical"`     | `"horizontal"` | Tabs in a row, or in a column                 |
| `locale`              | `string \| string[]`             | `undefined`    | Locale (or chain) for `MaybeLocalized` labels |
| `class`               | `string`                         | `undefined`    | Class for the `ul` wrapper                    |
| `classItem`           | `string`                         | `undefined`    | Class for each `li` element                   |
| `classButton`         | `string`                         | `undefined`    | Class for tab buttons                         |
| `classButtonActive`   | `string`                         | `undefined`    | Additional class for active tab               |
| `classButtonDisabled` | `string`                         | `undefined`    | Additional class for disabled tabs            |
| `unstyled`            | `boolean`                        | `false`        | Skip default styling                          |
| `el`                  | `HTMLUListElement`               | `undefined`    | Element reference (bindable)                  |

Any other attribute goes to the `ul` element.

## Tab Widths and Overflow

In a horizontal bar a tab is as wide as its label, so a label is not cut to make room for
the others. When the tabs do not all fit, the bar scrolls sideways:

- An end of the bar with more tabs beyond it fades out. The bar's own border (a line under
  the tabs) does not.
- The selected tab is brought into view: when the bar is first shown, when the selection
  moves and when the bar changes its width. Only the bar is scrolled, never the page.
- The scrollbar is hidden. The bar is scrolled by touch, a trackpad, Shift and the mouse
  wheel, or by moving through the tabs with the keyboard.

Only a label wider than the whole bar is cut.

```svelte
<!-- Tabs of equal widths that fill the bar. A label that does not fit its share is cut. -->
<TabbedMenu {items} classItem="flex-1" />

<!-- Tabs that wrap to more rows instead of scrolling -->
<TabbedMenu {items} class="flex-wrap" />
```

The bar clips what sticks out of it, such as a badge placed over the corner of a tab.

An `unstyled` bar has none of this CSS. Give it `overflow-x-auto` and the selected tab is
brought into view there as well. The ends with more tabs beyond them are marked with
`data-more-left="true"` and `data-more-right="true"` on the `ul`, for a hint of your own.

A vertical bar is a column of a fixed width (`--stuic-tabbed-menu-item-max-width`) and does
not scroll.

## TabbedMenuItem Interface

```typescript
interface TabbedMenuItem {
	id: string | number;
	label: THC | MaybeLocalized; // Text, HTML, Component or Snippet, or a locale-keyed record
	disabled?: boolean;
	class?: string;
	data?: Record<string, any>;
	// Gets the click that selects the tab. Return false to prevent selection
	onSelect?: (event: MouseEvent) => void | boolean;
	href?: string; // Render as anchor instead of button
}
```

A `label` that is a locale-keyed record (`{ en: "Home", sk: "Domov" }`) is resolved with the
`locale` prop.

## Item `onSelect` and Anchor Tabs

`item.onSelect` is asked before a tab is selected, with the `MouseEvent` of the click that
selects it. A key press that activates a tab is a click as well, so the handler never gets
another kind of event.

- Returning `false` keeps the selection where it is: `value` does not move and the bar's
  own `onSelect` is not called.
- On an item with an `href`, `event.preventDefault()` stops the navigation.

The two are independent. `false` alone still follows the link, which is what a bar whose
`value` follows the address wants. `preventDefault()` alone still selects the tab.

An item with an `href` is a real link (`<a role="tab">`), so a middle click, "open in new
tab" and "copy link address" work on it:

- A click that the browser takes elsewhere (⌘, Ctrl, Shift or Alt held, or not the primary
  button) selects nothing and calls neither `onSelect`. This page has not moved.
- A click or a key press on a disabled anchor tab does not follow its link.

```svelte
<script>
	import { goto } from "$app/navigation";

	// Tabs that are links, where a plain click replaces the history entry instead of
	// pushing one. A ⌘-click or a middle click still opens the tab's address elsewhere.
	const items = pages.map(({ id, label, href }) => ({
		id,
		label,
		href,
		onSelect: (event) => {
			event.preventDefault();
			goto(href, { replaceState: true });
		},
	}));
</script>
```

## CSS Variables

### Component Tokens

Override to customize appearance:

| Variable                                 | Default                            | Description             |
| ---------------------------------------- | ---------------------------------- | ----------------------- |
| `--stuic-tabbed-menu-tab-bg`             | `--stuic-color-surface`            | Tab background          |
| `--stuic-tabbed-menu-tab-text`           | `--stuic-color-surface-foreground` | Tab text color          |
| `--stuic-tabbed-menu-tab-bg-active`      | `--stuic-color-primary`            | Active tab background   |
| `--stuic-tabbed-menu-tab-text-active`    | `--stuic-color-primary-foreground` | Active tab text color   |
| `--stuic-tabbed-menu-border`             | `--stuic-color-border`             | Border color            |
| `--stuic-tabbed-menu-border-active`      | `--stuic-color-primary`            | Active tab border color |
| `--stuic-tabbed-menu-gap`                | `calc(var(--spacing) * 1)`         | Gap between tabs        |
| `--stuic-tabbed-menu-radius`             | `var(--stuic-radius)`              | Tab border radius       |
| `--stuic-tabbed-menu-padding-x`          | `calc(var(--spacing) * 3)`         | Horizontal padding      |
| `--stuic-tabbed-menu-padding-y`          | `calc(var(--spacing) * 2)`         | Vertical padding        |
| `--stuic-tabbed-menu-transition`         | `var(--stuic-transition)`          | Transition duration     |
| `--stuic-tabbed-menu-font-weight-active` | `var(--font-weight-medium)`        | Active tab font weight  |
| `--stuic-tabbed-menu-item-max-width`     | `100%`                             | Max width per tab item  |
| `--stuic-tabbed-menu-fade-size`          | `calc(var(--spacing) * 8)`         | Width of the end fade   |

`--stuic-tabbed-menu-radius` rounds the top corners of a tab, and the left ones in a vertical
bar. It is not declared: unset, the tabs take the shared `--stuic-radius`.

`--stuic-tabbed-menu-padding-x` and `--stuic-tabbed-menu-item-max-width` are not declared
either, because a vertical bar has other defaults: `calc(var(--spacing) * 4)` for the
padding, and `10rem` for the max width, which is there the width of the column of tabs.

### Example Overrides

```css
/* Global override */
:root {
	--stuic-tabbed-menu-tab-bg-active: var(--color-indigo-100);
	--stuic-tabbed-menu-tab-text-active: var(--color-indigo-900);
	--stuic-tabbed-menu-radius: var(--radius-lg);
}
```

```svelte
<!-- Local override -->
<TabbedMenu
	{items}
	style="--stuic-tabbed-menu-radius: 9999px; --stuic-tabbed-menu-padding-x: 2rem;"
/>
```

## Keyboard Navigation

- `Tab` - Enter the bar at the selected tab, or at the first enabled one when none is selected
- `ArrowRight` / `ArrowDown` - Move to next tab
- `ArrowLeft` / `ArrowUp` - Move to previous tab
- `Home` - Move to first tab
- `End` - Move to last tab
- `Enter` / `Space` - Select focused tab (an anchor tab's link is followed, as on a click)

The arrow keys, `Home` and `End` move the focus only, past disabled tabs. A tab is selected
with `Enter` or `Space`.
