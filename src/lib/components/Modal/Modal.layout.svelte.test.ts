import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { createRawSnippet } from "svelte";
// Layout is what is under test, and Modal's layout is Tailwind utilities, so this file
// loads the demo app's stylesheet (Tailwind + the library's CSS). The other Modal tests
// run without any CSS and stay in Modal.svelte.test.ts.
import "../../../app.css";
import Modal from "./Modal.svelte";

// The recipe `Honeypot` hides itself with. Tailwind's `sr-only` has the same geometry.
const HIDDEN =
	"position:absolute;width:1px;height:1px;padding:0;margin:-1px;" +
	"overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";

const text = (s: string) =>
	createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

// The padding is part of the case. Without it the hidden element's -1px margin puts it at
// x = -1..0, wholly left of the dialog box's origin, where nothing counts as scrollable
// overflow, and the second test passes on the broken layout.
const body = (html: string) =>
	createRawSnippet(() => ({
		render: () =>
			`<div style="padding:16px"><button>top</button><div style="height:3000px"></div>${html}</div>`,
	}));

async function open(html: string, props: Record<string, unknown> = {}) {
	const screen = await render(Modal, {
		visible: true,
		header: text("Title"),
		children: body(html),
		...props,
	});
	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toBeVisible();
	await expect.element(screen.getByRole("button", { name: "top" })).toHaveFocus();
	return dialog.element();
}

/** First class of every element under `root` that can be scrolled vertically. */
const scrolling = (root: Element) =>
	[root, ...root.querySelectorAll("*")]
		.filter(
			(el) =>
				/auto|scroll/.test(getComputedStyle(el).overflowY) &&
				el.scrollHeight > el.clientHeight + 1
		)
		.map((el) => el.className.split(" ")[0]);

const PIN = `<div id="pin" style="position:absolute;top:0;right:0;width:10px;height:10px"></div>`;

test("a long body scrolls in one place: the body", async () => {
	expect(scrolling(await open(""))).toEqual(["main"]);
});

test("a visually hidden element at the end of a long body adds no second scrollbar", async () => {
	// It sits after 3000px of content, far below the dialog's lower edge.
	expect(scrolling(await open(`<span style="${HIDDEN}">x</span>`))).toEqual(["main"]);
});

test("an absolute child of the body is placed from the body and scrolls with it", async () => {
	const root = await open(PIN);
	const main = root.querySelector(".main") as HTMLElement;
	const pin = root.querySelector("#pin") as HTMLElement;
	expect(pin.offsetParent).toBe(main);
	const before = pin.getBoundingClientRect().top;
	main.scrollTop = 500;
	expect(before - pin.getBoundingClientRect().top).toBe(500);
});

test('classMain="static" opts out: an absolute child is placed from the dialog box', async () => {
	const root = await open(PIN, { classMain: "static" });
	const main = root.querySelector(".main") as HTMLElement;
	const pin = root.querySelector("#pin") as HTMLElement;
	expect(getComputedStyle(main).position).toBe("static");
	expect(pin.offsetParent).toBe(root.querySelector(".box"));
	const before = pin.getBoundingClientRect().top;
	main.scrollTop = 500;
	expect(pin.getBoundingClientRect().top).toBe(before);
});
