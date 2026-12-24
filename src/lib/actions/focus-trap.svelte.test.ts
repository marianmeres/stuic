import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Fixture from "./focus-trap.fixture.svelte";

// The focus-trap action is pure focus management — jsdom can't observe it, real Chromium
// can. This is the proof deferred from the anchor-position hard proof into the
// portals/focus-trap backlog (#16). The action auto-focuses the first focusable element on
// mount and wraps Tab/Shift+Tab between the first and last focusable descendants. It knows
// the key by KeyboardEvent.code or .key; the first tests dispatch it with { code }.

test("auto-focuses the first focusable element on mount", async () => {
	const screen = await render(Fixture);
	await expect.element(screen.getByTestId("first")).toHaveFocus();
});

test("Tab on the last element wraps focus back to the first", async () => {
	const screen = await render(Fixture);
	const last = screen.getByTestId("last").element() as HTMLElement;
	last.focus();
	await expect.element(screen.getByTestId("last")).toHaveFocus();
	// The keydown bubbles to the action's listener on the container; Tab there wraps to first.
	last.dispatchEvent(new KeyboardEvent("keydown", { code: "Tab", bubbles: true }));
	await expect.element(screen.getByTestId("first")).toHaveFocus();
});

test("Shift+Tab on the first element wraps focus to the last", async () => {
	const screen = await render(Fixture);
	const first = screen.getByTestId("first").element() as HTMLElement;
	first.focus();
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	first.dispatchEvent(
		new KeyboardEvent("keydown", { code: "Tab", shiftKey: true, bubbles: true })
	);
	await expect.element(screen.getByTestId("last")).toHaveFocus();
});

test("autoFocusFirst=false leaves focus unmoved on mount", async () => {
	const screen = await render(Fixture, { autoFocusFirst: false });
	await expect.element(screen.getByTestId("first")).not.toHaveFocus();
});

test("enabled=false installs no trap (Tab on last does not wrap)", async () => {
	const screen = await render(Fixture, { enabled: false, autoFocusFirst: false });
	const last = screen.getByTestId("last").element() as HTMLElement;
	last.focus();
	last.dispatchEvent(new KeyboardEvent("keydown", { code: "Tab", bubbles: true }));
	// No trap wired -> the wrap-to-first never happens; the last element keeps focus.
	await expect.element(screen.getByTestId("last")).toHaveFocus();
});

// ---------------------------------------------------------------------------------------
// From here on the Tab key is pressed for real (`userEvent`), so that the browser's own
// move is part of the test: a dispatched `keydown` has no default action, and a trap that
// lets the focus out would still pass.

const tab = () => userEvent.keyboard("{Tab}");
const shiftTab = () => userEvent.keyboard("{Shift>}{Tab}{/Shift}");

/** The test id of the element that has the focus. */
const focused = () =>
	(document.activeElement as HTMLElement | null)?.dataset.testid ??
	document.activeElement?.tagName;

/** Whether this browser lets `el` take the focus at all. The focus is put back. */
function takesFocus(el: HTMLElement): boolean {
	const before = document.activeElement as HTMLElement | null;
	el.focus();
	const took = document.activeElement === el;
	before?.focus();
	return took;
}

test("Tab walks the controls in order and wraps at both ends", async () => {
	const screen = await render(Fixture);
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	await tab();
	expect(focused()).toBe("middle");
	await tab();
	expect(focused()).toBe("last");
	await tab();
	expect(focused()).toBe("first");
	await shiftTab();
	expect(focused()).toBe("last");
});

test("from the container itself: Tab goes in, Shift+Tab to the last control", async () => {
	const screen = await render(Fixture, { autoFocusFirst: false });
	const trap = screen.getByTestId("trap").element() as HTMLElement;
	trap.focus();
	expect(focused()).toBe("trap");
	await tab();
	expect(focused()).toBe("first");

	trap.focus();
	await shiftTab();
	expect(focused()).toBe("last");
});

test("from a container that is a Tab stop itself, Shift+Tab goes to the last control", async () => {
	const screen = await render(Fixture, { autoFocusFirst: false, containerTabindex: 0 });
	(screen.getByTestId("trap").element() as HTMLElement).focus();
	await shiftTab();
	expect(focused()).toBe("last");
});

test("from an element with tabindex=-1 before the controls, Shift+Tab goes to the last control", async () => {
	const screen = await render(Fixture, { kind: "inner-first", autoFocusFirst: false });
	(screen.getByTestId("inner").element() as HTMLElement).focus();
	expect(focused()).toBe("inner");
	await shiftTab();
	expect(focused()).toBe("last");
});

test("from an element with tabindex=-1 between the controls, the browser moves", async () => {
	const screen = await render(Fixture, { kind: "inner-middle", autoFocusFirst: false });
	const inner = screen.getByTestId("inner").element() as HTMLElement;
	inner.focus();
	await tab();
	expect(focused()).toBe("last");

	inner.focus();
	await shiftTab();
	expect(focused()).toBe("first");
});

test("the key is known by `key` too, where a keyboard reports no `code`", async () => {
	const screen = await render(Fixture);
	const last = screen.getByTestId("last").element() as HTMLElement;
	last.focus();
	last.dispatchEvent(
		new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })
	);
	await expect.element(screen.getByTestId("first")).toHaveFocus();
});

test("the trap works inside a shadow tree", async () => {
	// From inside a shadow tree `document.activeElement` is the host, whatever is focused.
	const host = document.createElement("div");
	const root = host.attachShadow({ mode: "open" });
	const target = root.appendChild(document.createElement("div"));
	document.body.append(host);
	const byId = (id: string) => root.querySelector(`[data-testid="${id}"]`) as HTMLElement;

	try {
		await render(Fixture, { target });
		expect(root.activeElement).toBe(byId("first"));
		byId("last").focus();
		await tab();
		expect(root.activeElement).toBe(byId("first"));
		await shiftTab();
		expect(root.activeElement).toBe(byId("last"));
	} finally {
		host.remove();
	}
});

// --- options -----------------------------------------------------------------------------

test("an options object without `enabled` keeps the trap on when it changes", async () => {
	const screen = await render(Fixture, { trap: { autoFocusFirst: false } });
	await screen.rerender({ trap: { autoFocusFirst: false } });
	(screen.getByTestId("last").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("first");
});

test("changed options leave the focus where it is", async () => {
	const screen = await render(Fixture, { trap: { enabled: true } });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	(screen.getByTestId("middle").element() as HTMLElement).focus();
	await screen.rerender({ trap: { enabled: true } });
	expect(focused()).toBe("middle");
});

test("switched on, the trap focuses the first control and wraps", async () => {
	const screen = await render(Fixture, { trap: { enabled: false } });
	expect(focused()).not.toBe("first");
	await screen.rerender({ trap: { enabled: true } });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	await shiftTab();
	expect(focused()).toBe("last");
});

test("switched on with autoFocusFirst=false, the focus stays and the trap wraps", async () => {
	const screen = await render(Fixture, {
		trap: { enabled: false, autoFocusFirst: false },
	});
	(screen.getByTestId("last").element() as HTMLElement).focus();
	await screen.rerender({ trap: { enabled: true, autoFocusFirst: false } });
	expect(focused()).toBe("last");
	await tab();
	expect(focused()).toBe("first");
});

test("switched off, Tab leaves the container", async () => {
	const screen = await render(Fixture, { trap: { enabled: true } });
	await screen.rerender({ trap: { enabled: false } });
	(screen.getByTestId("last").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("outside");
});

// --- what the markup calls a control, and what takes the focus ---------------------------

test("controls that cannot take the focus are not the first one to focus", async () => {
	const screen = await render(Fixture, { kind: "unfocusable-edges" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
});

test("controls that cannot take the focus do not end the trap: Shift+Tab", async () => {
	const screen = await render(Fixture, { kind: "unfocusable-edges" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	await shiftTab();
	expect(focused()).toBe("last");
});

test("controls that cannot take the focus do not end the trap: Tab", async () => {
	const screen = await render(Fixture, { kind: "unfocusable-edges" });
	(screen.getByTestId("last").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("first");
});

test("a control enabled later is reached, and the trap wraps after it", async () => {
	const screen = await render(Fixture, { kind: "late-control" });
	await screen.rerender({ kind: "late-control", lateDisabled: false });
	(screen.getByTestId("middle").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("last");
	await tab();
	expect(focused()).toBe("first");
});

test("the summary of a <details> is the control, not the <details>", async () => {
	const screen = await render(Fixture, { kind: "summary-last" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	await shiftTab();
	expect(focused()).toBe("last");
	await tab();
	expect(focused()).toBe("first");
});

// --- radio groups: one Tab stop per group ------------------------------------------------

test("a radio group at the end: Tab on the checked radio wraps", async () => {
	const screen = await render(Fixture, { kind: "radios-last" });
	(screen.getByTestId("picked").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("first");
	// and back to the checked radio, not to the last one in the markup
	await shiftTab();
	expect(focused()).toBe("picked");
});

test("a radio group at the start: Shift+Tab on the checked radio wraps", async () => {
	const screen = await render(Fixture, { kind: "radios-first", autoFocusFirst: false });
	(screen.getByTestId("picked").element() as HTMLElement).focus();
	await shiftTab();
	expect(focused()).toBe("last");
	await tab();
	expect(focused()).toBe("picked");
});

test("a radio group with nothing checked: Tab on any of its radios wraps", async () => {
	const screen = await render(Fixture, { kind: "radios-unchecked" });
	(screen.getByTestId("radio-s").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("first");
});

// --- scroll containers -------------------------------------------------------------------
// Chromium makes a scroll container that overflows and holds no control a Tab stop, so
// that the keyboard can scroll it; WebKit does not. Each test asks the browser it runs in.

test("a scroll container after the last control is not jumped over", async () => {
	const screen = await render(Fixture, { kind: "scroller-last" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	const scrolls = takesFocus(screen.getByTestId("scroller").element() as HTMLElement);

	await tab();
	expect(focused()).toBe(scrolls ? "scroller" : "first");
	await tab();
	expect(focused()).toBe("first");
	await shiftTab();
	expect(focused()).toBe(scrolls ? "scroller" : "first");
});

test("a scroll container before the first control is not jumped over", async () => {
	const screen = await render(Fixture, { kind: "scroller-first" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	const scrolls = takesFocus(screen.getByTestId("scroller").element() as HTMLElement);

	await shiftTab();
	expect(focused()).toBe(scrolls ? "scroller" : "last");
	await shiftTab();
	expect(focused()).toBe(scrolls ? "last" : "first");

	(screen.getByTestId("last").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe(scrolls ? "scroller" : "first");
});

test("a scroll container with tabindex=-1 is no Tab stop", async () => {
	const screen = await render(Fixture, { kind: "scroller-opted-out" });
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	const scroller = screen.getByTestId("scroller").element() as HTMLElement;
	// it would take the focus if it were given it
	expect(takesFocus(scroller)).toBe(true);
	await tab();
	expect(focused()).toBe("first");
	await shiftTab();
	expect(focused()).toBe("first");
});

test("Shift+Tab on a focused scroll container around the first control wraps", async () => {
	const screen = await render(Fixture, {
		kind: "scroller-around-first",
		autoFocusFirst: false,
	});
	const scroller = screen.getByTestId("scroller").element() as HTMLElement;
	scroller.focus();
	// WebKit: it takes no focus, there is nothing to press the key on
	if (document.activeElement !== scroller) return;
	await shiftTab();
	expect(focused()).toBe("last");
});

// --- what the trap leaves alone ----------------------------------------------------------

test("inside an element with Tab stops of its own the browser decides", async () => {
	const screen = await render(Fixture, { kind: "shadow-last", autoFocusFirst: false });
	const host = screen.getByTestId("host").element() as HTMLElement;
	expect(host.scrollHeight).toBeGreaterThan(host.clientHeight);
	(host.shadowRoot!.getElementById("one") as HTMLElement).focus();
	expect(focused()).toBe("host");
	await tab();
	expect(focused()).toBe("host");
	expect(host.shadowRoot!.activeElement?.id).toBe("two");
});

test("a control that keeps the Tab key for itself is left alone", async () => {
	const screen = await render(Fixture, { kind: "own-tab" });
	(screen.getByTestId("last").element() as HTMLElement).focus();
	await tab();
	expect(focused()).toBe("last");
});

test("a container with nothing the Tab key stops at does not swallow Tab", async () => {
	const screen = await render(Fixture, { kind: "no-controls" });
	(screen.getByTestId("inner").element() as HTMLElement).focus();
	expect(focused()).toBe("inner");
	await tab();
	expect(focused()).toBe("outside");
});
