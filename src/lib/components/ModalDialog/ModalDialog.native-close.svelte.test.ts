import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Fixture from "./ModalDialog.fixture.svelte";
import Harness from "./ModalDialogFocusHarness.test.svelte";

// The browser closes a modal <dialog> by itself when the keydown of Escape does not go
// through it. That is so when nothing in the dialog has the focus: the control that had it
// was removed or disabled (a "Save" button while it saves, a day of a month that is no
// longer shown). The Back gesture of Android closes it with no key at all.
//
// The keys are real ones here: a dispatched KeyboardEvent makes no browser close anything.
//
// "Closed" is `inDocument() === 0`. A dialog that only the browser closed has no `open`, but
// is still in the document, and on screen.

const inDocument = () => document.querySelectorAll("dialog").length;
const openDialogs = () => document.querySelectorAll("dialog[open]").length;
const frames = async (count = 3) => {
	for (let i = 0; i < count; i++) await new Promise((r) => requestAnimationFrame(r));
};

/** Takes the focus out of the dialog as an app does: the focused control is disabled. */
async function loseFocus(control: Element) {
	(control as HTMLButtonElement).focus();
	(control as HTMLButtonElement).disabled = true;
	await expect.poll(() => document.activeElement).toBe(document.body);
}

async function openWithoutFocus(props: Record<string, unknown> = {}) {
	const screen = await render(Fixture, props);
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
	await loseFocus(screen.getByTestId("inside").element());
	return screen;
}

test("Escape closes the dialog when nothing in it has the focus", async () => {
	const screen = await openWithoutFocus();
	await userEvent.keyboard("{Escape}");
	await expect.poll(inDocument).toBe(0);
	await expect.element(screen.getByTestId("opener")).toHaveFocus();

	// and it can be opened again
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
});

test("noEscapeClose: no Escape closes it, however often it is pressed", async () => {
	// More than one, because Chromium lets a page refuse only one between two clicks.
	await openWithoutFocus({ noEscapeClose: true });
	for (let i = 0; i < 4; i++) {
		await userEvent.keyboard("{Escape}");
		await frames();
		expect(openDialogs()).toBe(1);
		(document.activeElement as HTMLElement).blur();
	}
});

test("preEscapeClose is asked once for each Escape, and its `false` is kept to", async () => {
	let calls = 0;
	await openWithoutFocus({ preEscapeClose: () => (++calls, false) });
	for (let i = 1; i <= 4; i++) {
		await userEvent.keyboard("{Escape}");
		await frames();
		expect(calls).toBe(i);
		expect(openDialogs()).toBe(1);
		(document.activeElement as HTMLElement).blur();
	}
});

test("preClose is asked once, and its `false` is kept to", async () => {
	let calls = 0;
	await openWithoutFocus({ preClose: () => ++calls > 1 });
	await userEvent.keyboard("{Escape}");
	await frames();
	expect(calls).toBe(1);
	expect(openDialogs()).toBe(1);

	(document.activeElement as HTMLElement).blur();
	await userEvent.keyboard("{Escape}");
	await expect.poll(inDocument).toBe(0);
	expect(calls).toBe(2);
});

test("of two dialogs only the upper one is closed", async () => {
	const screen = await render(Harness, { body: "autofocus" });
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
	await screen.getByTestId("open-over").click();
	await expect.poll(openDialogs).toBe(2);
	await loseFocus(screen.getByTestId("over-first").element());

	await userEvent.keyboard("{Escape}");
	await expect.poll(inDocument).toBe(1);
	await frames();
	expect(openDialogs()).toBe(1);
	await expect.element(screen.getByTestId("marked")).toBeInTheDocument();
});

test("a dialog that something else closed is not left on screen", async () => {
	// `<form method="dialog">` does the same
	const screen = await render(Fixture);
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
	document.querySelector("dialog")!.close();
	await expect.poll(inDocument).toBe(0);
});

test("a file picker that is cancelled inside does not close the dialog", async () => {
	// `cancel` of <input type="file"> bubbles, that of the dialog does not
	const screen = await render(Fixture);
	await screen.getByTestId("opener").click();
	await expect.poll(openDialogs).toBe(1);
	const inside = screen.getByTestId("inside").element();
	inside.dispatchEvent(new Event("cancel", { bubbles: true }));
	await frames();
	expect(openDialogs()).toBe(1);
});
