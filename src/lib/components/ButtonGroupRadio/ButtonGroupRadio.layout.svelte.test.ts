import { render } from "vitest-browser-svelte";
import { afterEach, expect, test } from "vitest";
import ButtonGroupRadio from "./ButtonGroupRadio.svelte";
// Layout is what is measured here, so the tests need the real stylesheets.
import "../../../app.css";

const NINE = [
	"(any)",
	"Draft",
	"Planned",
	"Confirmed",
	"Packing",
	"Out",
	"Returned",
	"Closed",
	"Cancelled",
];

/** A host of a fixed width, with the boxes a toolbar usually puts around a control. */
function host(width: number, inner = "") {
	const outer = document.createElement("div");
	outer.style.width = `${width}px`;
	const target = document.createElement("div");
	if (inner) {
		outer.className = inner;
		outer.append(target);
	}
	document.body.append(outer);
	return { outer, target: inner ? target : outer };
}

afterEach(() => document.body.replaceChildren());

for (const inner of ["", "flex flex-wrap items-end gap-3"]) {
	test(`options that do not fit on one line wrap inside the group (parent: "${inner || "block"}")`, async () => {
		const { outer, target } = host(288, inner);
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options: NINE, size: "sm" },
		});
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		const box = group.getBoundingClientRect();
		expect(box.width).toBeLessThanOrEqual(288);
		expect(outer.scrollWidth).toBeLessThanOrEqual(outer.clientWidth);
		for (const radio of group.querySelectorAll("[role=radio]")) {
			const r = radio.getBoundingClientRect();
			expect(r.left, radio.textContent!).toBeGreaterThanOrEqual(box.left);
			expect(r.right, radio.textContent!).toBeLessThanOrEqual(box.right);
		}
	});
}

test("a wrapped group's corners do not cut across its options", async () => {
	for (const size of ["sm", "md", "lg"] as const) {
		const { target } = host(288);
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options: NINE, size },
		});
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		const first = group.querySelector("[role=radio]") as HTMLElement;
		expect(group.offsetHeight, size).toBeGreaterThan(2 * first.offsetHeight);
		// On the corner's diagonal, a radius r leaves r * (√2 - 1) outside the curve. The
		// first option's own curve has to start further in than the group's.
		const outside = (r: number) => r * (Math.SQRT2 - 1);
		const box = group.getBoundingClientRect();
		const inset = first.getBoundingClientRect();
		const inner =
			Math.hypot(inset.left - box.left, inset.top - box.top) +
			outside(first.offsetHeight / 2);
		const radius = parseFloat(getComputedStyle(group).borderTopLeftRadius);
		expect(outside(Math.min(radius, group.offsetHeight / 2)), size).toBeLessThan(inner);
		await screen.unmount();
	}
});

test("one row stays a full pill, also with a unitless 0 for the border or the padding, or no min-height", async () => {
	const styles = [
		"",
		"--stuic-button-group-border-width: 0",
		"--stuic-button-group-padding-y: 0",
	];
	// Only where the button's own text and padding are the smaller ones.
	const noMinHeight = "--stuic-button-group-button-min-height: 0px";
	for (const size of ["sm", "md", "lg"] as const) {
		for (const style of size === "lg" ? styles : [...styles, noMinHeight]) {
			const { target } = host(600);
			const screen = await render(ButtonGroupRadio, {
				target,
				props: { options: ["One", "Two", "Three"], size, style },
			});
			const group = screen.getByRole("radiogroup").element() as HTMLElement;
			expect(
				parseFloat(getComputedStyle(group).borderTopLeftRadius),
				`${size} ${style}`
			).toBeGreaterThanOrEqual(group.offsetHeight / 2);
			await screen.unmount();
		}
	}
});

test("options that fit stay on one line", async () => {
	for (const size of ["sm", "md", "lg"] as const) {
		const { target } = host(600);
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options: ["One", "Two", "Three"], size },
		});
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		const tops = [...group.querySelectorAll("[role=radio]")].map(
			(r) => r.getBoundingClientRect().top
		);
		expect(new Set(tops).size, size).toBe(1);
		await screen.unmount();
	}
});

test("a radius of 0 is square, with or without a unit", async () => {
	for (const zero of ["0", "0px"]) {
		const { target } = host(600);
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options: ["One", "Two"], style: `--stuic-button-group-radius: ${zero}` },
		});
		const group = screen.getByRole("radiogroup").element();
		expect(getComputedStyle(group).borderTopLeftRadius, zero).toBe("0px");
		await screen.unmount();
	}
});

test("a class of the consumer's decides: `max-w-*` is wrapped within, `flex-nowrap` opts out", async () => {
	const { target } = host(900);
	const screen = await render(ButtonGroupRadio, {
		target,
		props: { options: NINE, size: "sm", class: "max-w-xs" },
	});
	const group = screen.getByRole("radiogroup").element() as HTMLElement;
	const rows = () =>
		new Set(
			[...group.querySelectorAll("[role=radio]")].map(
				(r) => r.getBoundingClientRect().top
			)
		).size;
	expect(group.offsetWidth).toBe(320);
	expect(rows()).toBeGreaterThan(1);
	await screen.rerender({ class: "max-w-xs flex-nowrap" });
	expect(rows()).toBe(1);
});
