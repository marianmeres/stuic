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

/** The options' boxes, and how wide the text in each one is. */
function measure(group: HTMLElement) {
	return [...group.querySelectorAll<HTMLElement>("[role=radio]")].map((el) => {
		const range = document.createRange();
		range.selectNodeContents(el);
		const box = el.getBoundingClientRect();
		const text = range.getBoundingClientRect();
		return { el, box, text, padding: parseFloat(getComputedStyle(el).paddingLeft) };
	});
}

test("the inset is even on all sides, at the same overall height, in every size", async () => {
	const heights = { sm: 42, md: 44, lg: 62 };
	for (const size of ["sm", "md", "lg"] as const) {
		for (const cls of ["", "w-auto"]) {
			const { target } = host(600);
			const screen = await render(ButtonGroupRadio, {
				target,
				props: { options: ["Monthly", "Annual"], size, class: cls },
			});
			const group = screen.getByRole("radiogroup").element() as HTMLElement;
			const at = `${size} "${cls}"`;
			expect(group.offsetHeight, at).toBe(heights[size]);
			const outer = group.getBoundingClientRect();
			const [first, last] = measure(group).map((o) => o.box);
			const above = first.top - outer.top;
			expect(outer.bottom - first.bottom, `${at} bottom`).toBeCloseTo(above, 1);
			expect(first.left - outer.left, `${at} left`).toBeCloseTo(above, 1);
			expect(outer.right - last.right, `${at} right`).toBeCloseTo(above, 1);
			await screen.unmount();
		}
	}
});

test("a very short text option is a circle, with the text in its middle", async () => {
	const cases = [
		// In 14px text: at 16px a code and its padding are a little wider than 36px.
		{ size: "sm", options: ["EN", "SK", "DE"], fontSize: "14px" },
		{ size: "sm", options: ["1", "2", "3"] },
		{ size: "md", options: ["1", "2", "3"] },
		{ size: "lg", options: ["1", "2", "3"] },
	];
	for (const { size, options, fontSize = "" } of cases) {
		const { target } = host(600);
		target.style.fontSize = fontSize;
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options, size, class: "w-auto" },
		});
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		for (const { el, box, text } of measure(group)) {
			const at = `${size} ${el.textContent}`;
			expect(box.width, at).toBeCloseTo(box.height, 1);
			expect(
				Math.abs(text.left + text.right - box.left - box.right) / 2,
				`${at} x`
			).toBeLessThan(1);
			expect(
				Math.abs(text.top + text.bottom - box.top - box.bottom) / 2,
				`${at} y`
			).toBeLessThan(1);
		}
		await screen.unmount();
	}
});

test("a longer label is as wide as its text and padding, also beside a very short one", async () => {
	for (const size of ["sm", "md", "lg"] as const) {
		const { target } = host(600);
		const screen = await render(ButtonGroupRadio, {
			target,
			props: { options: ["I", "English", "Slovak"], size, class: "w-auto" },
		});
		const group = screen.getByRole("radiogroup").element() as HTMLElement;
		const [short, ...long] = measure(group);
		expect(short.box.width, size).toBeCloseTo(short.box.height, 1);
		for (const { el, box, text, padding } of long) {
			const at = `${size} ${el.textContent}`;
			expect(Math.abs(box.width - text.width - 2 * padding), at).toBeLessThan(0.5);
		}
		await screen.unmount();
	}
});
