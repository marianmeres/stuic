import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Harness from "./KeyboardScrollableHarness.test.svelte";

// `keyboardScrollable` gives a scroll container tabindex="0" while its content overflows
// and it holds no control, so that the keyboard can reach and scroll it in every browser
// (Chromium does that on its own, WebKit does not). The harness is a box of 100px with
// lines of 20px in it.

type Screen = Awaited<ReturnType<typeof render<typeof Harness>>>;
const scroller = (screen: Screen) =>
	screen.getByTestId("scroller").element() as HTMLElement;
const tabindex = (screen: Screen) => scroller(screen).getAttribute("tabindex");

/**
 * Lets what the observers still owe through: a ResizeObserver reports once for every
 * element it starts to watch, a frame later. Without the wait that report would notice
 * the change a test makes next, whatever the change is.
 */
const settle = () =>
	new Promise<void>((resolve) =>
		requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
	);

test("text that overflows: the container is a Tab stop and the keyboard scrolls it", async () => {
	const screen = await render(Harness);
	const el = scroller(screen);
	expect(el.scrollHeight).toBeGreaterThan(el.clientHeight);
	expect(tabindex(screen)).toBe("0");

	(screen.getByTestId("outside").element() as HTMLElement).focus();
	await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
	expect(document.activeElement).toBe(el);

	await userEvent.keyboard("{PageDown}");
	await expect.poll(() => el.scrollTop).toBeGreaterThan(0);
});

test("text that fits: no tabindex", async () => {
	const screen = await render(Harness, { lines: 1 });
	await settle();
	expect(tabindex(screen)).toBeNull();
});

test("text that overflows a box that does not scroll: no tabindex", async () => {
	// `hidden` scrolls by script only, and `visible` not at all
	for (const overflow of ["hidden", "visible"] as const) {
		const screen = await render(Harness, { overflow });
		const el = scroller(screen);
		expect(el.scrollHeight).toBeGreaterThan(el.clientHeight);
		await settle();
		expect(tabindex(screen)).toBeNull();
		await screen.unmount();
	}
});

test("a control in the content: no tabindex, the control is the Tab stop", async () => {
	const screen = await render(Harness, { control: true });
	await settle();
	expect(tabindex(screen)).toBeNull();
});

test("a control that cannot take the focus does not count", async () => {
	// disabled, and a control by its markup only
	const screen = await render(Harness, {
		control: true,
		disabled: true,
		hiddenInput: true,
	});
	expect(tabindex(screen)).toBe("0");
});

test("the author's tabindex is left alone", async () => {
	const screen = await render(Harness, { tabindex: -1 });
	await settle();
	expect(tabindex(screen)).toBe("-1");
	// and stays theirs when the content changes
	await screen.rerender({ tabindex: -1, lines: 1 });
	await settle();
	expect(tabindex(screen)).toBe("-1");
});

test("it follows the content: more text, less text", async () => {
	const screen = await render(Harness, { lines: 1 });
	await settle();
	expect(tabindex(screen)).toBeNull();
	await screen.rerender({ lines: 40 });
	await expect.poll(() => tabindex(screen)).toBe("0");
	await settle();
	await screen.rerender({ lines: 1 });
	await expect.poll(() => tabindex(screen)).toBeNull();
});

test("it follows the content: a control added, disabled, enabled, removed", async () => {
	// below the container's own children, and the last two change an attribute only
	const screen = await render(Harness);
	await settle();
	expect(tabindex(screen)).toBe("0");

	await screen.rerender({ control: true });
	await expect.poll(() => tabindex(screen)).toBeNull();
	await settle();

	await screen.rerender({ control: true, disabled: true });
	await expect.poll(() => tabindex(screen)).toBe("0");
	await settle();

	await screen.rerender({ control: true, disabled: false });
	await expect.poll(() => tabindex(screen)).toBeNull();
	await settle();

	await screen.rerender({ control: false });
	await expect.poll(() => tabindex(screen)).toBe("0");
});

test("it follows the content: a bare text that grows", async () => {
	// no element around the text, so no child whose size could be watched
	const screen = await render(Harness, { text: "short" });
	await settle();
	expect(tabindex(screen)).toBeNull();
	await screen.rerender({ text: "long ".repeat(2000) });
	await expect.poll(() => tabindex(screen)).toBe("0");
});

test("it follows the content: a child that came later, and grows later still", async () => {
	// an image that loads, a section that expands: a size changes, and no node
	const screen = await render(Harness, { lines: 1 });
	await settle();
	const late = document.createElement("div");
	scroller(screen).append(late);
	await settle();
	expect(tabindex(screen)).toBeNull();

	late.style.height = "500px";
	await expect.poll(() => tabindex(screen)).toBe("0");
});

test("it follows the container: made smaller, as by a smaller window", async () => {
	const screen = await render(Harness, { lines: 3 });
	await settle();
	expect(tabindex(screen)).toBeNull();
	scroller(screen).style.height = "30px";
	await expect.poll(() => tabindex(screen)).toBe("0");
});

test("the tabindex is not taken from under the focus", async () => {
	const screen = await render(Harness);
	const el = scroller(screen);
	el.focus();
	expect(document.activeElement).toBe(el);

	// the text fits now (as after a resize of the window): the person is still on it
	await screen.rerender({ lines: 1 });
	await settle();
	expect(tabindex(screen)).toBe("0");
	expect(document.activeElement).toBe(el);

	(screen.getByTestId("outside").element() as HTMLElement).focus();
	await expect.poll(() => tabindex(screen)).toBeNull();
});

test("detached, it takes its tabindex with it", async () => {
	const screen = await render(Harness);
	expect(tabindex(screen)).toBe("0");
	await screen.rerender({ attached: false });
	await expect.poll(() => tabindex(screen)).toBeNull();
});

test("detached with a change still to answer, it leaves the element alone", async () => {
	// a change of the content is answered in the next frame, and there is none for it
	const screen = await render(Harness, { lines: 1 });
	await settle();
	const tall = document.createElement("div");
	tall.style.height = "900px";
	scroller(screen).append(tall);
	// noticed (the observer reports in a microtask), and not answered yet
	await Promise.resolve();
	expect(tabindex(screen)).toBeNull();

	await screen.rerender({ lines: 1, attached: false });
	await settle();
	expect(tabindex(screen)).toBeNull();
});
