# Popover Action

A Svelte action that displays an anchored popover using CSS Anchor Positioning, with fallback to a centered modal when not supported.

## Options

| Option                | Type                                         | Default                                       | Description                                                                                        |
| --------------------- | -------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `enabled`             | `boolean`                                    | `true`                                        | Enable/disable popover                                                                             |
| `content`             | `THC \| null`                                | -                                             | Popover content (string, HTML, component, or snippet)                                              |
| `position`            | `PopoverPosition`                            | `"bottom"`                                    | Placement relative to anchor                                                                       |
| `trigger`             | `"click" \| "hover"`                         | `"click"`                                     | Trigger mode                                                                                       |
| `showDelay`           | `number`                                     | `100`                                         | Delay before showing (ms)                                                                          |
| `hideDelay`           | `number`                                     | `200`                                         | Delay before hiding (ms)                                                                           |
| `class`               | `string`                                     | -                                             | Custom CSS for popover container                                                                   |
| `offset`              | `string`                                     | `"0.25rem"`                                   | Margin from anchor (CSS value)                                                                     |
| `closeOthers`         | `boolean`                                    | `false`                                       | Close other open popovers                                                                          |
| `closeOnClickOutside` | `boolean`                                    | `true`                                        | Close on outside click (click trigger)                                                             |
| `closeOnEscape`       | `boolean`                                    | `true`                                        | Close on Escape key                                                                                |
| `showBackdrop`        | `boolean`                                    | `true`                                        | Show backdrop in fallback mode                                                                     |
| `forceFallback`       | `boolean`                                    | `false`                                       | Force centered modal mode                                                                          |
| `onShow`              | `() => void`                                 | -                                             | Callback when popover opens (see [Opening and closing](#opening-and-closing))                      |
| `onHide`              | `() => void`                                 | -                                             | Callback when popover has closed, once for each time it closes                                     |
| `open`                | `boolean`                                    | -                                             | Opens and closes the popover when its value changes                                                |
| `id`                  | `string`                                     | -                                             | Name for `openPopover(id)`, `closePopover(id)`, `togglePopover(id)` and `isPopoverOpen(id)`        |
| `container`           | `HTMLElement \| (() => HTMLElement \| null)` | closest open `<dialog>`, else `document.body` | Where to append the popover — pass a bounded shell to keep the overlay inside its stacking context |

## Positions

```
top-left       top        top-right
top-span-left           top-span-right

         left  [anchor]  right

bottom-span-left        bottom-span-right
bottom-left   bottom    bottom-right
```

## Usage

### Click Trigger (Default)

```svelte
<script lang="ts">
	import { popover } from "stuic";
</script>

<button
	use:popover={() => ({
		content: "Hello! This is a popover.",
	})}
>
	Click Me
</button>
```

### Hover Trigger

```svelte
<button
	use:popover={() => ({
		content: "Hover content here",
		trigger: "hover",
		position: "top",
	})}
>
	Hover Me
</button>
```

### HTML Content

```svelte
<button
	use:popover={() => ({
		content: { html: "<strong>Bold</strong> and <em>italic</em>" },
		position: "right",
	})}
>
	With HTML
</button>
```

### Component Content

```svelte
<script lang="ts">
	import MyPopoverContent from "./MyPopoverContent.svelte";
</script>

<button
	use:popover={() => ({
		content: { component: MyPopoverContent, props: { data: someData } },
	})}
>
	With Component
</button>
```

### Dynamic Content

```svelte
<script lang="ts">
	let count = $state(0);
</script>

<button
	use:popover={() => ({
		content: `Count: ${count}`,
		position: "top",
	})}
>
	Count: {count}
</button>
```

### With Callbacks

```svelte
<button
	use:popover={() => ({
		content: "Tracked popover",
		onShow: () => console.log("Opened"),
		onHide: () => console.log("Closed"),
	})}
>
	Tracked
</button>
```

### Close Others

```svelte
<button
	use:popover={() => ({
		content: "Only one at a time",
		closeOthers: true,
	})}
>
	Exclusive
</button>
```

### Custom Container (Bounded Shells)

When the app renders inside a bounded shell that is a stacking context and/or a
fixed containing block (e.g. a centered frame with `contain: layout paint`, an
embedded widget, a transformed wrapper), a body-level popover can only paint
entirely above or below that shell. Pass `container` to keep the overlay inside
it:

```svelte
<button
	use:popover={() => ({
		content: "Stays inside the frame",
		container: () => document.querySelector(".app-frame"),
	})}
>
	Framed
</button>
```

## Opening and closing

- **No room next to the anchor.** A popover that overflows sideways wherever it is anchored is
  shown as the centered modal instead, right after it opened. It counts as open all the while, but
  its content is rendered anew: `onShow` is called a second time, `onHide` is not. The old content
  loses the focus if it had it, and a `closePopover(id)` or `togglePopover(id)` called right in
  that `focusout` is ignored, so content that closes itself when the focus leaves it stays open.
  (Setting the `open` option to `false` there still closes it.)
- **Closing takes 200 ms.** The popover fades out, then it leaves the page and `onHide` is called.
  Opened again before that, the old one leaves at once: `onHide` is called first, then the new one
  is shown.

## Helper Function

```ts
import { isPopoverSupported } from "stuic";

if (isPopoverSupported()) {
	// CSS Anchor Positioning is available
} else {
	// Will use fallback centered modal
}
```

## CSS Variables

| Variable                 | Default                    | Description          |
| ------------------------ | -------------------------- | -------------------- |
| `--stuic-popover-bg`     | `--stuic-surface-elevated` | Popover background   |
| `--stuic-popover-text`   | `--stuic-text`             | Popover text color   |
| `--stuic-popover-border` | `--stuic-border-subtle`    | Popover border color |

### Example Override

```css
:root {
	--stuic-popover-bg: var(--color-slate-50);
	--stuic-popover-border: var(--color-slate-300);
}
```

**Note:** Popover CSS variables may not work with inline style props because popovers are created outside the anchor's DOM tree. Set them in your global CSS.

## Notes

- Uses CSS Anchor Positioning API when available, and checks where the browser put it: a popover the browser misplaced (Safari 27.2 does, on a scrolled page, once something has fixed the page's body, as many scroll locks do) is placed next to its anchor by hand, and the popover element carries `data-placement="manual"`
- Falls back to centered modal overlay when not supported
- For hover mode, popover persists when cursor moves to the popover itself
- ARIA attributes are automatically managed (`aria-haspopup`, `aria-expanded`, `aria-controls`)
