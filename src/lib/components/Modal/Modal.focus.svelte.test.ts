import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { createRawSnippet } from "svelte";
// The body scrolls only with Modal's real layout, which is Tailwind utilities, and the
// `<dialog>` is displayed before it is open only with them too. So this file loads the demo
// app's stylesheet, as Modal.layout.svelte.test.ts does.
import "../../../app.css";
import Modal from "./Modal.svelte";

const text = (s: string) =>
	createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

// Taller than the dialog can be, so `.main` scrolls. The first control is inside it, and
// the header has none: the scroll container comes first in the document.
const longForm = createRawSnippet(() => ({
	render: () =>
		`<div style="padding:16px">` +
		`<input data-testid="first" aria-label="first" />` +
		`<div style="height:3000px"></div>` +
		`</div>`,
}));

// Text only, and taller than the dialog can be: `.main` scrolls and holds no control.
const longText = createRawSnippet(() => ({
	render: () => `<div style="padding:16px"><div style="height:3000px">Terms</div></div>`,
}));

const twoButtons = createRawSnippet(() => ({
	render: () =>
		`<div>` +
		`<button data-testid="decline">Decline</button>` +
		`<button data-testid="accept">Accept</button>` +
		`</div>`,
}));

const name = (el: Element) =>
	(el as HTMLElement).dataset?.testid ?? el.className.split(" ")[0] ?? el.tagName;

test("a body that scrolls: the first control is focused once, and not blurred", async () => {
	// Focused, blurred by `showModal()` and focused again would end in the right place too,
	// but an app that validates on blur would take that blur for the person leaving the
	// field, before they did anything.
	const log: string[] = [];
	const record = (e: Event) => log.push(`${e.type} ${name(e.target as Element)}`);
	document.addEventListener("focusin", record);
	document.addEventListener("focusout", record);

	try {
		const screen = await render(Modal, {
			visible: true,
			header: text("Title"),
			children: longForm,
		});
		const dialog = screen.getByRole("dialog");
		await expect.element(dialog).toHaveAttribute("open");

		const main = dialog.element().querySelector(".main")!;
		expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);

		await expect.element(screen.getByTestId("first")).toHaveFocus();
		expect(log.filter((line) => line.endsWith(" first"))).toEqual(["focusin first"]);
	} finally {
		document.removeEventListener("focusin", record);
		document.removeEventListener("focusout", record);
	}
});

test("a text-only body that scrolls is a Tab stop, and the keyboard scrolls it", async () => {
	// Chromium makes such a body a Tab stop on its own. WebKit does not, and there the
	// text could not be scrolled without a pointer. Modal gives the body tabindex="0"
	// while it is like that, so every browser does the same: the body has the focus as
	// the dialog opens, the keys scroll it, and the Tab key leads back to it from the
	// last button.
	const screen = await render(Modal, {
		visible: true,
		header: text("Terms"),
		children: longText,
		footer: twoButtons,
	});
	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toHaveAttribute("open");

	const main = dialog.element().querySelector(".main") as HTMLElement;
	expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
	expect(main.getAttribute("tabindex")).toBe("0");
	await expect.poll(() => name(document.activeElement!)).toBe("main");

	await userEvent.keyboard("{PageDown}");
	await expect.poll(() => main.scrollTop).toBeGreaterThan(0);

	const round: string[] = [];
	for (let i = 0; i < 3; i++) {
		await userEvent.keyboard("{Tab}");
		round.push(name(document.activeElement!));
	}
	expect(round).toEqual(["decline", "accept", "main"]);

	// and the other way round, from where the round ended
	await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
	expect(name(document.activeElement!)).toBe("accept");
});

test("a body that scrolls and holds a control is no Tab stop itself", async () => {
	// The control is the stop, and the keys scroll the body while the focus is in it.
	const screen = await render(Modal, {
		visible: true,
		header: text("Title"),
		children: longForm,
	});
	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toHaveAttribute("open");
	await expect.element(screen.getByTestId("first")).toHaveFocus();
	const main = dialog.element().querySelector(".main") as HTMLElement;
	expect(main.hasAttribute("tabindex")).toBe(false);
});

test("the dialog is open in the first frame it is displayed in", async () => {
	// Its `flex` class overrides the browser's `dialog:not([open]) { display: none }`, so a
	// dialog that is mounted but not open yet is on screen and takes input, without being
	// modal. Sampled once per frame, which is as often as anything can be seen or clicked.
	let closedFrames = 0;
	let openFrames = 0;
	let sampling = true;
	const sample = () => {
		const el = document.querySelector("dialog");
		if (el && getComputedStyle(el).display !== "none") {
			if (el.open) openFrames++;
			else closedFrames++;
		}
		if (sampling) requestAnimationFrame(sample);
	};
	requestAnimationFrame(sample);

	try {
		const screen = await render(Modal, { visible: true, children: text("Body") });
		await expect.element(screen.getByRole("dialog")).toHaveAttribute("open");
		await expect.poll(() => openFrames).toBeGreaterThan(0);
		expect(closedFrames).toBe(0);
	} finally {
		sampling = false;
	}
});
