# Modal

A styled modal dialog with optional header and footer sections. Built on top of `ModalDialog` (native `<dialog>` element) with focus trap and scroll locking.

## Props

| Prop           | Type                                                | Default | Description                                                                                                                                          |
| -------------- | --------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visible`      | `boolean`                                           | `false` | Controls visibility (bindable)                                                                                                                       |
| `onEscape`     | `() => void \| boolean \| Promise<void \| boolean>` | -       | Escape handler. Return/resolve `false` to **veto** the close and keep the modal open (see below); anything else (incl. `undefined`) closes as before |
| `noScrollLock` | `boolean`                                           | `false` | Disable body scroll lock                                                                                                                             |
| `classInner`   | `string`                                            | -       | CSS for inner width container                                                                                                                        |
| `class`        | `string`                                            | -       | CSS for modal box                                                                                                                                    |
| `classHeader`  | `string`                                            | -       | CSS for header section                                                                                                                               |
| `classMain`    | `string`                                            | -       | CSS for main content (the scrolling body, `relative`; see [Scrolling and positioned content](#scrolling-and-positioned-content))                     |
| `classFooter`  | `string`                                            | -       | CSS for footer section                                                                                                                               |
| `labelledby`   | `string`                                            | -       | ARIA labelledby ID                                                                                                                                   |
| `describedby`  | `string`                                            | -       | ARIA describedby ID                                                                                                                                  |
| `el`           | `HTMLDivElement`                                    | -       | Modal element reference (bindable)                                                                                                                   |

## Snippets

| Snippet    | Description             |
| ---------- | ----------------------- |
| `header`   | Optional header section |
| `children` | Main modal content      |
| `footer`   | Optional footer section |

## Methods

| Method          | Description                                 |
| --------------- | ------------------------------------------- |
| `open(opener?)` | Open modal, optionally track opener element |
| `close()`       | Close modal                                 |
| `setOpener(el)` | Set element to refocus when closed          |
| `visibility()`  | Returns object with `visible` getter        |

## Usage

### Basic Modal

```svelte
<script lang="ts">
	import { Modal } from "stuic";

	let modal: Modal;
</script>

<button onclick={(e) => modal.open(e)}>Open Modal</button>

<Modal bind:this={modal} onEscape={() => modal.close()}>
	<div class="p-6">
		<h2>Modal Title</h2>
		<p>Modal content goes here.</p>
		<button onclick={() => modal.close()}>Close</button>
	</div>
</Modal>
```

### With Header and Footer

```svelte
<Modal bind:this={modal} onEscape={() => modal.close()}>
	{#snippet header()}
		<div class="p-4 border-b">
			<h2>Confirm Action</h2>
		</div>
	{/snippet}

	<div class="p-6">Are you sure you want to proceed?</div>

	{#snippet footer()}
		<div class="p-4 border-t flex justify-end gap-2">
			<button onclick={() => modal.close()}>Cancel</button>
			<button onclick={handleConfirm}>Confirm</button>
		</div>
	{/snippet}
</Modal>
```

### With Visibility Binding

`visible` works both ways: set it to `true` to open the modal and to `false` to close it. It also turns `false` when the modal closes on its own (`close()`, Escape, a click outside).

```svelte
<script lang="ts">
	let visible = $state(false);
</script>

<button onclick={() => (visible = true)}>Open</button>

<Modal bind:visible>
	<div class="p-6">
		Content
		<button onclick={() => (visible = false)}>Close</button>
	</div>
</Modal>
```

### Vetoable Escape close (confirm before dismiss)

`onEscape` can **keep the modal open** by returning (or resolving to) `false` —
useful for an "unsaved changes" guard. It may be async: the modal stays open
until the returned promise resolves, so you can await a confirm dialog.

```svelte
<script lang="ts">
	let modal: Modal;
	let dirty = $state(false);

	// Return false to VETO the close and keep the modal open.
	async function requestClose(): Promise<boolean> {
		if (dirty && !(await confirmDiscard())) return false; // veto — stay open
		modal.close();
		return true;
	}
</script>

<Modal bind:this={modal} onEscape={requestClose} noClickOutsideClose>
	<div class="p-6">Edit form with unsaved changes…</div>
</Modal>
```

> Only the Escape path is vetoable. The Cancel button and programmatic
> `close()` are yours to gate — run the same confirm before calling `close()`.

### Custom Sizing

```svelte
<Modal bind:this={modal} classInner="md:w-lg" class="rounded-lg">
	<div class="p-6">Smaller modal</div>
</Modal>
```

## Focus

When the modal opens, the focus goes to the control with `autofocus` if there is one, otherwise to the first control: in the header if it has one, else in the body, else in the footer. That holds when the body is long enough to scroll, where Chromium on its own would focus the scrolling body and not the field in it.

A body that scrolls and has no control in it (a long text) is a control itself: while that holds it has `tabindex="0"`, so the keyboard can reach it and scroll it. It gets the focus when the modal opens, unless the header has a control, and it is a stop of the Tab key between the header's controls and the footer's. Chromium does this on its own; Safari does not, and there the text could not be scrolled without a pointer. The focus ring of the body is drawn inside it (`--stuic-modal-ring-width`, `--stuic-modal-ring-color`).

When the modal closes, the focus returns to what opened it, also when it was opened by `visible = true`. See [ModalDialog](../ModalDialog/README.md#focus).

## Scrolling and positioned content

The body (`.main`, where `children` render) is the modal's scroll container: the header and footer stay put and a long body scrolls between them. It is also `position: relative`, so it is the containing block of what is positioned inside it. An `absolute` element with no positioned ancestor of its own is placed from the body, clipped by it, and scrolls with its content. That includes visually hidden elements (`sr-only`, a `Honeypot`): placed from the dialog's outer box instead, one far down a long body gives the dialog a second scrollbar, and that one scrolls the whole modal out of view.

`classMain="static"` opts out. An `absolute` child is then placed from the dialog's box and stays put while the body scrolls (say, a close button pinned to the corner of a modal without a `header`). A visually hidden element in such a body needs a `relative` wrapper of its own.

## Responsive Behavior

By default, Modal is:

- **Mobile**: Full screen with 1rem margins from viewport edges
- **Desktop (md+)**: Centered, max-width 768px, auto height with max 80vh

### PWA safe area (automatic)

When the app runs installed/standalone (display-mode standalone or fullscreen) and the Modal is **full-bleed** (below the `md` breakpoint), its content is automatically padded by the device safe-area insets so the header / content / footer clear the status bar, notch and home indicator. This is **inert in a normal browser tab** (`env()` → `0`) and on **centered desktop** modals (which don't touch the edges). No prop required. To go truly edge-to-edge, override the padding on the inner panel via `class`.

## CSS Variables

Override to customize appearance:

| Variable                   | Default                    | Description                             |
| -------------------------- | -------------------------- | --------------------------------------- |
| `--stuic-modal-bg`         | `--stuic-color-background` | Modal background color                  |
| `--stuic-modal-text`       | `--stuic-color-foreground` | Modal text color                        |
| `--stuic-modal-radius`     | `--stuic-radius-container` | Border radius (desktop only)            |
| `--stuic-modal-ring-width` | `3px`                      | Focus ring of a body that is a Tab stop |
| `--stuic-modal-ring-color` | `--stuic-color-ring`       | Its color                               |

### Customization Examples

```css
/* Global override */
:root {
	--stuic-modal-bg: var(--stuic-color-background);
	--stuic-modal-radius: var(--radius-lg);
}
```

```svelte
<!-- Local override -->
<Modal style="--stuic-modal-bg: var(--stuic-color-muted);">
	Content with muted background
</Modal>
```

Note: Modal inherits backdrop styling from ModalDialog. See ModalDialog documentation for backdrop customization (`--stuic-modal-dialog-backdrop`).

## Relationship to ModalDialog

Modal is a higher-level component built on `ModalDialog`. It provides:

- Pre-styled header/main/footer layout
- Responsive sizing (fullscreen mobile, centered desktop)
- Conventional styling (background, rounded corners, etc.)

Use `ModalDialog` directly when you need full control over the content layout.
