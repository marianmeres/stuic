# ModalDialog

A modal component using the native HTML `<dialog>` element with `showModal()`. Provides built-in backdrop, focus management, and accessibility.

## Props

| Prop                  | Type        | Default | Description                                          |
| --------------------- | ----------- | ------- | ---------------------------------------------------- |
| `noClickOutsideClose` | `boolean`   | `false` | Disable close on outside click                       |
| `noEscapeClose`       | `boolean`   | `false` | Disable close on Escape key                          |
| `noScrollLock`        | `boolean`   | `false` | Disable body scroll lock                             |
| `noAutoFocus`         | `boolean`   | `false` | Focus the content box on open, not a control         |
| `preEscapeClose`      | `() => any` | -       | Hook before Escape close (return `false` to prevent) |
| `preClose`            | `() => any` | -       | Hook before any close (return `false` to prevent)    |
| `type`                | `string`    | -       | Optional UI hint (added as `data-type` attribute)    |
| `class`               | `string`    | -       | CSS for content box                                  |
| `classDialog`         | `string`    | -       | CSS for dialog element                               |
| `ariaLabelledby`      | `string`    | -       | ID reference for aria-labelledby                     |
| `ariaDescribedby`     | `string`    | -       | ID reference for aria-describedby                    |

## Methods

| Method          | Description                                            |
| --------------- | ------------------------------------------------------ |
| `open(opener?)` | Open modal with `showModal()`, optionally track opener |
| `close()`       | Close modal                                            |
| `setOpener(el)` | Set element to refocus when closed                     |
| `visibility()`  | Returns object with `visible` getter                   |

## Usage

### Basic Dialog

```svelte
<script lang="ts">
	import { ModalDialog } from "stuic";

	let dialog: ModalDialog;
</script>

<button onclick={(e) => dialog.open(e)}>Open Dialog</button>

<ModalDialog bind:this={dialog} class="p-6 rounded-lg max-w-md">
	<h2>Dialog Title</h2>
	<p>This uses the native dialog element.</p>
	<button onclick={() => dialog.close()}>Close</button>
</ModalDialog>
```

### With Pre-close Validation

```svelte
<script lang="ts">
	let hasUnsavedChanges = $state(false);
</script>

<ModalDialog
	bind:this={dialog}
	preClose={() => {
		if (hasUnsavedChanges) {
			return confirm("Discard unsaved changes?");
		}
	}}
	class="p-6 rounded-lg"
>
	<form>
		<input oninput={() => (hasUnsavedChanges = true)} />
		<button type="button" onclick={() => dialog.close()}>Close</button>
	</form>
</ModalDialog>
```

### Prevent Outside Click Close

```svelte
<ModalDialog bind:this={dialog} noClickOutsideClose class="p-6 rounded-lg">
	<p>Click outside won't close this dialog.</p>
	<button onclick={() => dialog.close()}>Close</button>
</ModalDialog>
```

### Async Pre-close Hook

```svelte
<ModalDialog
	bind:this={dialog}
	preEscapeClose={async () => {
		const shouldClose = await confirmAction();
		return shouldClose;
	}}
>
	Content
</ModalDialog>
```

### Check Visibility State

```svelte
<script lang="ts">
	let dialog: ModalDialog;

	function logVisibility() {
		console.log("Is visible:", dialog.visibility().visible);
	}
</script>
```

## Focus

`open()` renders the `<dialog>` and calls `showModal()` right after, without waiting for a frame, so the dialog is not on screen before it is modal. For the caller it is still asynchronous: `open()` returns before the dialog is open.

`showModal()` puts the focus on the element the browser picks: the one with `autofocus` if the content has one, otherwise the first focusable one. That is the first control, unless an element with a `tabindex` comes before it (`tabindex="-1"` counts too). `ModalDialog` changes that in two cases:

- **A scroll container around the first control.** Chromium counts a scroll container whose content overflows as focusable, and picks it over the first control inside it. The focus goes to that control instead. A scroll container with no control in it keeps the focus, which is what lets the keyboard scroll it.
- **`noAutoFocus`.** The content box gets the focus, and Tab goes to the first control. Use it where a focused control would be wrong: a date picker, an image preview.

While the dialog is open, Tab and Shift+Tab stay inside it (`focusTrap`): from the last control the focus goes around to the first one, and back. A scroll container with no control in it is part of that round where the browser makes it a Tab stop (Chromium does), so a long text can still be scrolled by keyboard after the focus has moved on to the buttons. Give such a container `tabindex="-1"` to leave it out, as for a list that is worked with the arrow keys.

Safari makes no scroll container a Tab stop, so there a text that scrolls is out of the keyboard's reach unless the focus is on a control inside it. The content box of the dialog takes care of itself: while it scrolls and holds no control, it has `tabindex="0"` in every browser (so do the body of `Modal`, the panel of `Drawer` and a long message of `AlertConfirmPrompt`). Give a scroll container of your own `tabindex="0"` when it holds a text and no control.

On close the focus returns to the opener: the element or click event passed to `open()`, otherwise the element that had the focus when `open()` was called. When nothing had it (Safari does not focus a button on a click), the opener is the control that was pressed, which the event being handled at that moment tells. A dialog opened outside of any event, with the focus nowhere, has no opener: name it with `setOpener(el)`.

## Escape without the focus

The browser closes a modal `<dialog>` by itself when Escape is pressed while nothing in it has the focus (the focused control was removed or disabled, as a "Save" button is while it saves), and on the Back gesture of Android. `ModalDialog` treats both as an Escape in the dialog: `noEscapeClose`, `preEscapeClose` and `preClose` count, and the focus returns to the opener. The same goes for a `<form method="dialog">` in the content, so with `noEscapeClose` such a form does not close the dialog: call `close()` instead.

## CSS Variables

### Component Tokens

Override to customize appearance:

| Variable                          | Default                            | Description                   |
| --------------------------------- | ---------------------------------- | ----------------------------- |
| `--stuic-modal-dialog-radius`     | `--radius-lg`                      | Border radius of content box  |
| `--stuic-modal-dialog-transition` | `150ms`                            | Animation/transition duration |
| `--stuic-modal-dialog-backdrop`   | `rgb(0 0 0 / 0.4)`                 | Backdrop overlay color        |
| `--stuic-modal-dialog-bg`         | `--stuic-color-surface`            | Content box background        |
| `--stuic-modal-dialog-text`       | `--stuic-color-surface-foreground` | Content box text color        |
| `--stuic-modal-dialog-shadow`     | `--shadow-xl`                      | Content box shadow            |

### Customization Examples

```css
/* Global override - all dialogs */
:root {
	--stuic-modal-dialog-radius: 0;
	--stuic-modal-dialog-backdrop: rgb(0 0 0 / 0.7);
}
```

```svelte
<!-- Local override - single dialog -->
<ModalDialog bind:this={dialog} style="--stuic-modal-dialog-radius: 9999px;">
	Content with pill-shaped radius
</ModalDialog>
```

## Relationship to Modal

`Modal` is a higher-level component built on top of `ModalDialog`.

| Feature  | ModalDialog  | Modal                                            |
| -------- | ------------ | ------------------------------------------------ |
| Layout   | Raw content  | Header/main/footer structure                     |
| Styling  | Minimal      | Pre-styled box with backgrounds                  |
| Sizing   | Manual       | Responsive (fullscreen mobile, centered desktop) |
| Use case | Full control | Quick conventional modals                        |

Use `ModalDialog` when you need complete control over the modal content and styling. Use `Modal` for conventional modal dialogs with header/footer sections.
