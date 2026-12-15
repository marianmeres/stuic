import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { createRawSnippet } from "svelte";
import DataTable from "./DataTable.svelte";
// Browser tests don't load component css on their own, and this file is about nothing else.
import "./index.css";

// Desktop layout (see DataTable.svelte.test.ts)
Object.defineProperty(window, "innerWidth", { value: 1200, configurable: true });

const PILL = `<span class="stuic-pill">In stock</span>`;

async function cellTextOverflow(html: string, rowHref?: () => string) {
	const view = await render(DataTable, {
		columns: [{ key: "status", label: "Status" }],
		data: [{ id: "a", status: "x" }],
		rowHref,
		cell: createRawSnippet(() => ({ render: () => html })),
	});
	await expect.element(page.getByRole("table")).toBeInTheDocument();
	const { textOverflow } = getComputedStyle(view.container.querySelector("tbody td")!);
	await view.unmount();
	return textOverflow;
}

test("a cell with nothing but a pill clips, so no ellipsis trails the pill", async () => {
	expect(await cellTextOverflow(PILL)).toBe("clip");
});

test("...also when the pill is wrapped, linked, or both", async () => {
	expect(await cellTextOverflow(`<span>${PILL}</span>`)).toBe("clip");
	expect(await cellTextOverflow(PILL, () => "#/a")).toBe("clip");
	expect(await cellTextOverflow(`<span>${PILL}</span>`, () => "#/a")).toBe("clip");
});

test("text keeps the ellipsis, and so do several pills or text beside a pill", async () => {
	expect(await cellTextOverflow(`<span>Some text</span>`)).toBe("ellipsis");
	expect(await cellTextOverflow(`<span>${PILL} ${PILL}</span>`)).toBe("ellipsis");
	expect(await cellTextOverflow(`<span><b>Name</b> ${PILL}</span>`)).toBe("ellipsis");
});
