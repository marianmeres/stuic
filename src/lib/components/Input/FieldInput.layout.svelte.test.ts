import { render } from "vitest-browser-svelte";
import { afterEach, expect, test } from "vitest";
import FieldInput from "./FieldInput.svelte";
// Layout is what is measured here, so the tests need the real stylesheets.
import "../../../app.css";

/**
 * A fixed-width host that is its own block formatting context. Without one, a top margin
 * on the field's first child collapses through `.stuic-input` and out of the host, and
 * the input card then sits at the top of `.stuic-input` even when it was pushed down.
 */
function host(width: number) {
	const el = document.createElement("div");
	el.style.width = `${width}px`;
	el.style.display = "flow-root";
	document.body.append(el);
	return el;
}

const gapAbove = (target: HTMLElement) =>
	target.querySelector(".input-box")!.getBoundingClientRect().top -
	target.getBoundingClientRect().top;

afterEach(() => document.body.replaceChildren());

// The reported case end to end, default props included: the 480px `labelLeftBreakpoint`
// turns `labelLeft` on at 600px and off at 400px, and an unlabelled field must sit at the
// top of its host either way.
for (const width of [600, 400]) {
	test(`an unlabelled field ${width}px wide has no gap above its input card`, async () => {
		const target = host(width);
		await render(FieldInput, { target, props: { "aria-label": "Search" } });
		// let the measured width reach the breakpoint effect before reading the layout
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		expect(gapAbove(target)).toBe(0);
	});
}

test("a labelled field 600px wide puts its label to the left of the input card", async () => {
	const target = host(600);
	await render(FieldInput, { target, props: { label: "Search" } });
	const label = target.querySelector(".label-box")!;
	const input = target.querySelector(".input-box")!;
	await expect
		.poll(() => input.getBoundingClientRect().left)
		.toBeGreaterThanOrEqual(label.getBoundingClientRect().right);
	expect(input.getBoundingClientRect().top).toBe(target.getBoundingClientRect().top);
});
