import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { page, type LocatorSelectors } from "vitest/browser";
import { flushSync } from "svelte";
import AlertConfirmPrompt from "./AlertConfirmPrompt.svelte";
import {
	AlertConfirmPromptStack,
	createAlert,
	createConfirm,
	createPrompt,
} from "./alert-confirm-prompt-stack.svelte.js";

// AlertConfirmPrompt is a stack-driven overlay: it renders nothing until `acp.current`
// is set, at which point a {#if acp?.current} block mounts a <ModalDialog> (native
// <dialog>) and an internal $effect calls modal.open(). open() does
// waitForNextRepaint().then(() => dialog.showModal()) — so the dialog appears
// ASYNCHRONOUSLY. Every presence/absence assertion therefore goes through
// expect.element / expect.poll retries, never a synchronous read.
//
// The stack mutates a $state array that lives OUTSIDE the component (in the
// AlertConfirmPromptStack instance). After calling acp.alert()/confirm()/prompt() we
// flushSync() to push that external reactivity through the component's $effect; the
// retry loop then absorbs the repaint-deferred showModal().
//
// We drive the dialogs through the Promise-based wrappers (createAlert / createConfirm /
// createPrompt). They wire onOk/onCancel/onEscape to call acp.shift() (clearing
// `current`, which closes + unmounts the dialog) and then resolve the promise — so a
// single button click both closes the overlay and settles a value we can await.
//
// Default button labels come from the stack constructor: labelOk="OK", labelCancel=
// "Cancel". The Ok/Cancel buttons are real <button>s (Button.svelte) whose visible text
// is the label, so getByRole("button", { name: /ok/i }) targets them.

// Typed against the locator surface (LocatorSelectors) rather than
// ReturnType<typeof render> — render's result is generic in the component type
// (RenderResult<C>), and only the locator methods are used here.
const okBtn = (screen: LocatorSelectors) => screen.getByRole("button", { name: /^ok$/i });
const cancelBtn = (screen: LocatorSelectors) =>
	screen.getByRole("button", { name: /^cancel$/i });

// ---------------------------------------------------------------- ALERT

test("ALERT: setting acp.current opens the dialog and renders the message", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	// Before anything is pushed, there is no dialog (the {#if acp?.current} guard).
	expect(screen.container.querySelector("dialog")).toBeNull();

	const alert = createAlert(acp);
	// createAlert puts the message into `content`; default title is "Alert".
	void alert("Hello");
	flushSync();

	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();
	await expect.element(screen.getByText("Hello")).toBeInTheDocument();
	// Alert has exactly one action button: OK (no Cancel).
	await expect.element(okBtn(screen)).toBeInTheDocument();
	await expect.element(cancelBtn(screen)).not.toBeInTheDocument();
});

test("ALERT: the focus trap lands focus on the OK button (only focusable element)", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const alert = createAlert(acp);
	void alert("Hello");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	// ModalDialog applies use:focusTrap{autoFocusFirst:true}; the box div carries no
	// positive tabindex, so the first (and only) focusable descendant in an alert is
	// the OK button — the trap focuses it on open. This is a real, focusable target,
	// not a non-interactive node.
	await expect.element(okBtn(screen)).toHaveFocus();
});

test("ALERT: clicking OK resolves the promise, clears acp.current and closes the dialog", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const alert = createAlert(acp);
	const promise = alert("Done");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	expect(acp.current).toBeTruthy();

	await okBtn(screen).click();

	// The wrapper's onOk resolves the alert promise (with undefined) ...
	await expect(promise).resolves.toBeUndefined();
	// ... shift() emptied the stack ...
	await expect.poll(() => acp.current).toBeUndefined();
	// ... so the dialog unmounts.
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

// ---------------------------------------------------------------- CONFIRM

test("CONFIRM: renders both Cancel and OK buttons", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const confirm = createConfirm(acp);
	void confirm("Sure?");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await expect.element(screen.getByText("Sure?")).toBeInTheDocument();
	await expect.element(cancelBtn(screen)).toBeInTheDocument();
	await expect.element(okBtn(screen)).toBeInTheDocument();
});

test("CONFIRM: clicking OK resolves true and closes the dialog", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const confirm = createConfirm(acp);
	const promise = confirm("Proceed?");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();

	await okBtn(screen).click();

	await expect(promise).resolves.toBe(true);
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("CONFIRM: clicking Cancel resolves false and closes the dialog", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const confirm = createConfirm(acp);
	const promise = confirm("Proceed?");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();

	await cancelBtn(screen).click();

	await expect(promise).resolves.toBe(false);
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

// ---------------------------------------------------------------- PROMPT

test("PROMPT: renders a text input alongside OK / Cancel", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const prompt = createPrompt(acp);
	void prompt("Name?");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await expect.element(screen.getByText("Name?")).toBeInTheDocument();
	// PROMPT mounts a FieldInput -> a real <input type="text"> (role "textbox").
	await expect.element(screen.getByRole("textbox")).toBeInTheDocument();
	await expect.element(okBtn(screen)).toBeInTheDocument();
});

test("PROMPT: filling the input and clicking OK resolves the typed value", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const prompt = createPrompt(acp);
	// default value "" so the input starts empty.
	const promise = prompt("Name?");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();

	const input = screen.getByRole("textbox");
	await input.fill("Marian");
	// The OK handler reads current.value, which is bound to the input via bind:value.
	await okBtn(screen).click();

	await expect(promise).resolves.toBe("Marian");
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("PROMPT: a default value pre-fills the input and resolves unchanged on OK", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const prompt = createPrompt(acp);
	const promise = prompt("Name?", "Anonymous");
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await expect.element(screen.getByRole("textbox")).toHaveValue("Anonymous");

	await okBtn(screen).click();
	await expect(promise).resolves.toBe("Anonymous");
});

// A hand-rolled `onOk` owns the close and may shift the stack whenever it likes,
// including from a later microtask. Svelte's `bind:value` on the prompt <input>
// registers an async "input" listener that re-reads the binding getter after
// `await tick()`, and Current.svelte fires a synthetic "input" event on OK, so a shift
// landing inside that window used to make the (then `current.value`) getter throw
// "Cannot read properties of undefined (reading 'value')" as an unhandled rejection.
// The field now binds through null-safe accessors. `Promise.resolve().then(shift)` is
// the shape that reliably lands in the window in Chromium.
test("PROMPT: an onOk that shifts one microtask late closes cleanly, no unhandled error", async () => {
	const rejections: unknown[] = [];
	const onRejection = (e: PromiseRejectionEvent) => {
		rejections.push(e.reason);
		// Keep the assertion below the single point of failure (vitest would otherwise
		// also report the rejection as a run-level error).
		e.preventDefault();
	};
	window.addEventListener("unhandledrejection", onRejection);

	try {
		const acp = new AlertConfirmPromptStack();
		const screen = await render(AlertConfirmPrompt, { acp });

		let seen: string | undefined;
		acp.prompt(
			(value: string) =>
				Promise.resolve().then(() => {
					seen = value;
					acp.shift();
				}),
			{ title: "Delete account?", value: "hunter2" }
		);
		flushSync();

		await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
		await okBtn(screen).click();

		await expect.poll(() => acp.current).toBeUndefined();
		await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
		expect(seen).toBe("hunter2");
		// Let the deferred re-read (a microtask or two after the click) settle.
		await new Promise((r) => setTimeout(r, 50));
		expect(rejections).toEqual([]);
	} finally {
		window.removeEventListener("unhandledrejection", onRejection);
	}
});

// The documented idiom: return the promise, do the work, then shift. The dialog stays
// up with OK disabled (isPending) until the returned promise settles, for prompts too.
test("PROMPT: an async onOk keeps the dialog pending (OK disabled) until it shifts", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	let release!: () => void;
	const inFlight = new Promise<void>((r) => (release = r));
	acp.prompt(
		async () => {
			await inFlight;
			acp.shift();
		},
		{ title: "Delete account?", value: "hunter2" }
	);
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await okBtn(screen).click();

	// Still open, and the one button that could re-run the action is disabled.
	await expect.element(okBtn(screen)).toBeDisabled();
	expect(acp.length).toBe(1);

	release();
	await expect.poll(() => acp.current).toBeUndefined();
	await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

// ---------------------------------------------------------------- ESCAPE

test("ESCAPE: pressing Escape on the dialog resolves the confirm wrapper to false and closes", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	const confirm = createConfirm(acp);
	const promise = confirm("Sure?");
	flushSync();

	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();

	// The Escape listener lives on the <dialog> (ModalDialog's onkeydown handler, keyed
	// off e.key === "Escape"). It runs preEscapeClose -> current.onEscape (the wrapper's,
	// which shifts the stack and resolves false), then closes.
	const el = dialog.element() as HTMLDialogElement;
	el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

	await expect(promise).resolves.toBe(false);
	await expect.poll(() => acp.current).toBeUndefined();
	// Re-query via the role locator (it polls the live DOM); wrapping the now-detached
	// `el` in page.elementLocator throws on the removed node.
	await expect.element(dialog).not.toBeInTheDocument();
});

// The component routes Escape through `acp.escape()`, which only runs the current
// dialog's `onEscape` (default: `shift`). With two dialogs queued, Escape must pop
// exactly the first one and reveal the second; the old `escape()` shifted twice.
test("ESCAPE: on a stack of two, Escape pops only the current dialog and reveals the next", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.confirm(acp.shift, { title: "First" });
	acp.alert("Second");
	flushSync();

	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();
	await expect.element(screen.getByText("First")).toBeInTheDocument();
	expect(acp.length).toBe(2);

	const el = dialog.element() as HTMLDialogElement;
	el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

	await expect.poll(() => acp.length).toBe(1);
	await expect.element(screen.getByText("Second")).toBeInTheDocument();
	// Still open: preClose vetoes the ModalDialog close while the stack is non-empty.
	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
});

// ---------------------------------------------------------------- STACKING

test("STACK: dismissing the current alert reveals the next queued one without closing", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	// Two plain alerts; their default onOk is acp.shift, so clicking OK advances the
	// stack. Only the head (current) is shown at a time.
	acp.alert("First");
	acp.alert("Second");
	flushSync();

	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();
	await expect.element(screen.getByText("First")).toBeInTheDocument();
	expect(acp.length).toBe(2);
	const el = dialog.element();

	// Click OK -> shift() drops "First"; acp.current is now "Second" (still truthy), so
	// the component's $effect calls modal.open() again (a no-op while already visible)
	// rather than modal.close() — the {#if acp?.current} guard stays true and the dialog
	// is never torn down. (preClose={() => !acp.length} is the secondary guard that would
	// also veto a close() while length>0, but here close() is never reached.) Current just
	// re-renders with the new head.
	await okBtn(screen).click();

	await expect.poll(() => acp.length).toBe(1);
	await expect.element(screen.getByText("Second")).toBeInTheDocument();
	// Same <dialog> element is still mounted (it was never torn down).
	await expect.element(page.elementLocator(el)).toBeInTheDocument();
});

// ---------------------------------------------------------------- PRIMARY INTENT

// Button renders its `intent` prop as a data-intent attribute (styling only, no CSS in
// the test env), so the intent resolution is asserted on that attribute.
test("INTENT: the warn variant renders the OK button as destructive (confirm + prompt)", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.confirm(() => {}, { title: "Delete?", variant: "warn" });
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "destructive");
	// Only the primary button is affected.
	await expect.element(cancelBtn(screen)).not.toHaveAttribute("data-intent");

	acp.reset();
	acp.prompt(() => {}, { title: "Type DELETE", variant: "warn" });
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "destructive");
});

// An alert's OK button just dismisses the dialog (onOk defaults to acp.shift), so the
// warn *message* severity must not leak into the *action* intent.
test("INTENT: the warn variant does NOT make an alert's OK button destructive", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.alert({ title: "Cannot close yet", variant: "warn" });
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "primary");
});

test("INTENT: non-warn variants keep the primary OK button", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	// variant defaults to "info" when not given.
	acp.confirm(() => {}, { title: "Proceed?" });
	flushSync();
	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "primary");

	acp.reset();
	acp.confirm(() => {}, { title: "Boom", variant: "error" });
	flushSync();
	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "primary");
});

test("INTENT: an explicit intentButtonPrimary wins over the warn default", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, {
		acp,
		intentButtonPrimary: "warning",
	});

	acp.confirm(() => {}, { title: "Delete?", variant: "warn" });
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "warning");
});

// ---------------------------------------------------------------- PER DIALOG OVERRIDES

test("INTENT: a per dialog intentButtonPrimary wins over the component prop", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp, intentButtonPrimary: "accent" });

	// Opting a single dialog out of the app wide setup (and out of the warn default).
	acp.confirm(() => {}, {
		title: "Delete?",
		variant: "warn",
		intentButtonPrimary: "primary",
	});
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "primary");

	// The next dialog is back to the component level prop.
	acp.reset();
	acp.confirm(() => {}, { title: "Proceed?" });
	flushSync();

	await expect.element(okBtn(screen)).toHaveAttribute("data-intent", "accent");
});

test("INTENT: per dialog cancel/custom intents win over the component props", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, {
		acp,
		intentButtonCancel: "accent",
		intentButtonCustom: "accent",
	});

	acp.confirm(() => {}, {
		title: "Delete?",
		labelCustom: "Later",
		onCustom: () => {},
		intentButtonCancel: "warning",
		intentButtonCustom: "success",
	});
	flushSync();

	await expect.element(cancelBtn(screen)).toHaveAttribute("data-intent", "warning");
	await expect
		.element(screen.getByRole("button", { name: /^later$/i }))
		.toHaveAttribute("data-intent", "success");
});

test("CLASS: per dialog button classes are merged on top of the component props", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, {
		acp,
		classButtonPrimary: "min-w-24",
	});

	acp.alert({ title: "Hi", classButton: "uppercase", classButtonPrimary: "min-w-48" });
	flushSync();

	const ok = okBtn(screen);
	// classButton applies to the dialog's buttons...
	await expect.element(ok).toHaveClass("uppercase");
	// ...and the per dialog primary class wins the twMerge conflict with the prop.
	await expect.element(ok).toHaveClass("min-w-48");
	await expect.element(ok).not.toHaveClass("min-w-24");
});

// ---------------------------------------------------------------- ICON

// The icon is rendered via {@html} into a `.icon-box` div that exists only when there
// is markup to show, so its presence is asserted on that class.
const iconBox = (screen: { container: HTMLElement }) =>
	screen.container.ownerDocument.querySelector(".stuic-acp .icon-box");

test("ICON: the default (iconFn true) renders the variant's icon box", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.alert({ title: "Hello", variant: "error" });
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await expect.poll(() => iconBox(screen)?.querySelector("svg")).toBeTruthy();
});

// `false` used to reach `fn?.()`, which throws on a non-nullish non-function, so the
// dialog never opened.
test("ICON: iconFn false opens the dialog without an icon box", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.alert({ title: "Hello", content: "No icon here", iconFn: false });
	flushSync();

	await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
	await expect.element(screen.getByText("No icon here")).toBeInTheDocument();
	expect(iconBox(screen)).toBeNull();
});

test("ICON: iconFn false as the stack default hides every dialog's icon", async () => {
	const acp = new AlertConfirmPromptStack({ iconFn: false });
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.confirm(() => {}, { title: "Proceed?", content: "Still no icon" });
	flushSync();

	await expect.element(screen.getByText("Still no icon")).toBeInTheDocument();
	expect(iconBox(screen)).toBeNull();
});

test("ICON: a custom iconFn renders its markup", async () => {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });

	acp.alert({ title: "Hello", iconFn: () => `<i data-testid="custom-icon"></i>` });
	flushSync();

	await expect.element(screen.getByTestId("custom-icon")).toBeInTheDocument();
	expect(iconBox(screen)?.querySelector("[data-testid=custom-icon]")).toBeTruthy();
});
