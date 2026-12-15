import { render } from "vitest-browser-svelte";
import { expect, test, vi } from "vitest";
import { createRawSnippet } from "svelte";
import Gantt, { type GanttRow } from "./Gantt.svelte";
import type { GanttAxisProblem } from "./gantt-geometry.js";
// the layout tests at the bottom need the real stylesheet; the rest do not care
import "./index.css";

// Note: browser tests don't load the component index.css, so nothing here asserts
// computed layout — the geometry contract is the *declared* `left`/`width`, which
// is exactly what `gantt-geometry.test.ts` computes and this file wires up.

const WINDOW = { from: "2026-09-01", to: "2026-09-10", locale: "en-US" }; // 10 day columns

const ROWS: GanttRow[] = [
	{
		id: "a",
		label: "Design",
		description: "2 people",
		bars: [{ from: "2026-09-01", to: "2026-09-02", label: "Wireframes" }],
	},
	{
		id: "b",
		label: "Build",
		bars: [{ from: "2026-09-03", to: "2026-09-06", intent: "primary", progress: 0.5 }],
	},
];

const bars = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".stuic-gantt-bar")];
const units = (c: HTMLElement) => [
	...c.querySelectorAll<HTMLElement>(".stuic-gantt-unit"),
];
const groups = (c: HTMLElement) =>
	[...c.querySelectorAll<HTMLElement>(".stuic-gantt-group")].map((g) =>
		g.textContent?.trim()
	);
const text = (s: string) =>
	createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

// ============================================================================
// axis
// ============================================================================

test("day axis: a unit cell per day, grouped by month, weekends and today flagged", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: "2026-09-03",
	});
	const u = units(container);
	expect(u.length).toBe(10);
	expect(u[0].getAttribute("data-date")).toBe("2026-09-01");
	expect(u.at(-1)!.getAttribute("data-date")).toBe("2026-09-10");
	expect(groups(container)).toEqual(["Sep 2026"]);

	// 2026-09-05 / -06 are Sat / Sun
	expect(
		u.filter((x) => x.hasAttribute("data-weekend")).map((x) => x.dataset.date)
	).toEqual(["2026-09-05", "2026-09-06"]);
	expect(
		u.filter((x) => x.hasAttribute("data-today")).map((x) => x.dataset.date)
	).toEqual(["2026-09-03"]);
	expect(container.querySelector("[data-today-marker]")).not.toBeNull();
});

test("today={null} removes the marker line and the header flag", async () => {
	const { container } = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
	expect(container.querySelector("[data-today-marker]")).toBeNull();
	expect(units(container).some((u) => u.hasAttribute("data-today"))).toBe(false);
});

test("unit=month: one column per month, grouped by year", async () => {
	const { container } = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-01-15", to: "2026-03-02" }] }],
		unit: "month",
		locale: "en-US",
		today: null,
	});
	expect(units(container).map((u) => u.dataset.date)).toEqual([
		"2026-01-01",
		"2026-02-01",
		"2026-03-01",
	]);
	expect(groups(container)).toEqual(["2026"]);
});

test("the window defaults to the extent of the bars", async () => {
	const { container } = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-09-04", to: "2026-09-06" }] }],
		locale: "en-US",
		today: null,
	});
	expect(units(container).map((u) => u.dataset.date)).toEqual([
		"2026-09-04",
		"2026-09-05",
		"2026-09-06",
	]);
});

test("unitWidth sets the zoom token; 'fit' switches to the flexible layout", async () => {
	const px = await render(Gantt, { rows: ROWS, ...WINDOW, unitWidth: 64 });
	const root = px.container.querySelector<HTMLElement>(".stuic-gantt")!;
	expect(root.style.getPropertyValue("--stuic-gantt-unit-width")).toBe("64px");
	expect(root.style.getPropertyValue("--_gantt-columns")).toBe("10");
	expect(root.hasAttribute("data-fit")).toBe(false);

	const fit = await render(Gantt, { rows: ROWS, ...WINDOW, unitWidth: "fit" });
	const fitRoot = fit.container.querySelector<HTMLElement>(".stuic-gantt")!;
	expect(fitRoot.hasAttribute("data-fit")).toBe(true);
	expect(fitRoot.style.getPropertyValue("--stuic-gantt-unit-width")).toBe("");
});

// ============================================================================
// bars
// ============================================================================

test("bars are placed as percentages of the track, both ends inclusive", async () => {
	const { container } = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
	const b = bars(container);
	expect(b.length).toBe(2);
	// Sep 1–2 of a Sep 1–10 window: columns 0..1 of 10
	expect(b[0].style.left).toBe("0%");
	expect(b[0].style.width).toBe("20%");
	// Sep 3–6: columns 2..5
	expect(b[1].style.left).toBe("20%");
	expect(b[1].style.width).toBe("40%");
	expect(b[1].getAttribute("data-intent")).toBe("primary");
	expect(b[1].getAttribute("data-kind")).toBe("bar");
});

test("an overhanging bar is clipped to the window and flagged on both ends", async () => {
	const { container } = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-08-01", to: "2026-10-01" }] }],
		...WINDOW,
		today: null,
	});
	const bar = bars(container)[0];
	expect(bar.style.left).toBe("0%");
	expect(bar.style.width).toBe("100%");
	expect(bar.hasAttribute("data-clipped-start")).toBe(true);
	expect(bar.hasAttribute("data-clipped-end")).toBe(true);
});

test("a bar outside the window is dropped, not pinned to an edge", async () => {
	const { container } = await render(Gantt, {
		rows: [
			{ label: "x", bars: [{ from: "2026-01-01", to: "2026-01-05" }] },
			{ label: "y", bars: [{ from: "2026-09-02", to: "2026-09-02" }] },
		],
		...WINDOW,
		today: null,
	});
	// the row still renders (its label is the point of the left column) — only the bar is gone
	expect(container.querySelectorAll(".stuic-gantt-row").length).toBe(2);
	expect(bars(container).length).toBe(1);
});

test("progress renders a clamped fill; a milestone gets a point and no width", async () => {
	const { container } = await render(Gantt, {
		rows: [
			{ bars: [{ from: "2026-09-01", to: "2026-09-10", progress: 2 }] },
			{ bars: [{ from: "2026-09-06", milestone: true, label: "Ship" }] },
		],
		...WINDOW,
		today: null,
	});
	const fill = container.querySelector<HTMLElement>(".stuic-gantt-bar-progress")!;
	expect(fill.style.width).toBe("100%"); // 2 clamped to 1

	const milestone = bars(container)[1];
	expect(milestone.getAttribute("data-kind")).toBe("milestone");
	expect(milestone.style.left).toBe("55%"); // middle of the 6th of 10 columns
	expect(milestone.style.width).toBe("");
	expect(container.querySelector(".stuic-gantt-bar-progress")).toBe(fill); // none on the milestone
});

test("inset marks the emphasis bar drawn inside a wider one", async () => {
	const { container } = await render(Gantt, {
		rows: [
			{
				bars: [
					{ from: "2026-09-01", to: "2026-09-08" },
					{ from: "2026-09-03", to: "2026-09-05", inset: true },
				],
			},
		],
		...WINDOW,
		today: null,
	});
	expect(bars(container).map((b) => b.hasAttribute("data-inset"))).toEqual([false, true]);
});

// ============================================================================
// interaction + a11y
// ============================================================================

test("without onSelect a bar is a non-interactive img; with it, a button", async () => {
	const plain = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
	const span = bars(plain.container)[0];
	expect(span.tagName).toBe("SPAN");
	expect(span.getAttribute("role")).toBe("img");

	const onSelect = vi.fn();
	const clickable = await render(Gantt, { rows: ROWS, ...WINDOW, today: null, onSelect });
	const button = bars(clickable.container)[0];
	expect(button.tagName).toBe("BUTTON");
	expect(button.getAttribute("type")).toBe("button");
	expect(button.getAttribute("role")).toBeNull();
});

test("onSelect fires once with the bar, its row and both indexes", async () => {
	const onSelect = vi.fn();
	const screen = await render(Gantt, { rows: ROWS, ...WINDOW, today: null, onSelect });
	await screen.getByRole("button").nth(1).click();
	expect(onSelect).toHaveBeenCalledOnce();
	const detail = onSelect.mock.calls[0][0];
	expect(detail.rowIndex).toBe(1);
	expect(detail.barIndex).toBe(0);
	expect(detail.row.id).toBe("b");
	expect(detail.bar.intent).toBe("primary");
	expect(detail.placement.days).toBe(4);
	expect(detail.point).toBe(null);
});

test("a disabled bar is inert: a span, aria-disabled, and no callback", async () => {
	const onSelect = vi.fn();
	const { container } = await render(Gantt, {
		rows: [{ label: "x", bars: [{ from: "2026-09-02", disabled: true, href: "/x" }] }],
		...WINDOW,
		today: null,
		onSelect,
	});
	const bar = bars(container)[0];
	expect(bar.tagName).toBe("SPAN");
	expect(bar.getAttribute("aria-disabled")).toBe("true");
	expect(bar.hasAttribute("href")).toBe(false);
	bar.click();
	expect(onSelect).not.toHaveBeenCalled();
});

test("href renders a link, and the row's href links its label", async () => {
	const { container } = await render(Gantt, {
		rows: [
			{ label: "Build", href: "/rows/b", bars: [{ from: "2026-09-02", href: "/b" }] },
		],
		...WINDOW,
		today: null,
	});
	const bar = bars(container)[0];
	expect(bar.tagName).toBe("A");
	expect(bar.getAttribute("href")).toBe("/b");
	expect(
		container.querySelector<HTMLAnchorElement>(".stuic-gantt-row-link")!.href
	).toContain("/rows/b");
});

test("default accessible name is the row + bar label and the localized range", async () => {
	const { container } = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
	expect(bars(container)[0].getAttribute("aria-label")).toBe(
		"Design – Wireframes: Sep 1 – 2, 2026"
	);
	// a single day is not a range
	expect(bars(container)[1].getAttribute("aria-label")).toBe("Build: Sep 3 – 6, 2026");
});

test("formatBarAria overrides the accessible name", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: null,
		formatBarAria: (d) => `row ${d.rowIndex}`,
	});
	expect(bars(container).map((b) => b.getAttribute("aria-label"))).toEqual([
		"row 0",
		"row 1",
	]);
});

// ============================================================================
// labels, overrides, empty
// ============================================================================

test("the label column appears only when a row has a label, and labels= forces it", async () => {
	const withLabels = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
	expect(
		withLabels.container.querySelector(".stuic-gantt")!.hasAttribute("data-labels")
	).toBe(true);
	expect(withLabels.container.querySelectorAll(".stuic-gantt-row-label").length).toBe(2);

	const without = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-09-02" }] }],
		...WINDOW,
		today: null,
	});
	expect(
		without.container.querySelector(".stuic-gantt")!.hasAttribute("data-labels")
	).toBe(false);
	expect(without.container.querySelector(".stuic-gantt-corner")).toBeNull();

	const forced = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-09-02" }] }],
		...WINDOW,
		today: null,
		labels: true,
	});
	expect(forced.container.querySelectorAll(".stuic-gantt-row-label").length).toBe(1);
});

test("formatColumn / formatGroup replace the header text", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: null,
		formatColumn: (c) => c.date.slice(5),
		formatGroup: (g) => `[${g.span}]`,
	});
	expect(units(container)[0].textContent?.trim()).toBe("09-01");
	expect(groups(container)).toEqual(["[10]"]);
});

test("the empty snippet replaces the rows but keeps the axis", async () => {
	const { container } = await render(Gantt, {
		rows: [],
		...WINDOW,
		today: null,
		empty: text("Nothing planned"),
	});
	expect(units(container).length).toBe(10);
	expect(container.querySelector(".stuic-gantt-empty")?.textContent).toContain(
		"Nothing planned"
	);
	expect(bars(container).length).toBe(0);
});

test("unstyled drops every stuic class but keeps the data contract", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: "2026-09-03",
		unstyled: true,
	});
	expect(container.querySelector(".stuic-gantt")).toBeNull();
	expect(container.querySelector(".stuic-gantt-bar")).toBeNull();
	const root = container.querySelector<HTMLElement>("[data-unit]")!;
	expect(root.getAttribute("data-unit")).toBe("day");
	expect(root.getAttribute("data-labels")).toBe("");
	expect(container.querySelectorAll("[data-date]").length).toBe(10);
	expect(container.querySelectorAll('[data-kind="bar"]').length).toBe(2);
});

// ============================================================================
// a window that cannot be drawn
//
// `buildGanttAxis` throws on these, and the component used to call it bare inside
// a `$derived`: a ten-year window from a date picker, or a backwards one from a
// pasted link, took the whole page down. Each test here would fail on that throw
// before reaching its first assertion.
// ============================================================================

const root = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-unit]")!;
const invalidBox = (c: HTMLElement) =>
	c.querySelector<HTMLElement>(".stuic-gantt-invalid");

test("a window too wide to draw renders a message in the frame instead of throwing", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		from: "2020-01-01",
		to: "2030-01-01",
		today: null,
	});
	expect(root(container).getAttribute("data-invalid")).toBe("too-many-columns");
	expect(invalidBox(container)?.textContent?.trim()).toBe(
		"This period is too long to show. Choose a shorter one."
	);
	// the frame is still there, the chart is not
	expect(container.querySelector(".stuic-gantt-viewport")).not.toBeNull();
	expect(container.querySelector(".stuic-gantt-inner")).toBeNull();
	expect(units(container).length).toBe(0);
	expect(bars(container).length).toBe(0);
	expect(root(container).style.getPropertyValue("--_gantt-columns")).toBe("");
});

test("the same window one unit coarser draws: the check follows the unit", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		from: "2020-01-01",
		to: "2030-01-01",
		unit: "month",
		today: null,
	});
	expect(root(container).hasAttribute("data-invalid")).toBe(false);
	expect(invalidBox(container)).toBeNull();
	expect(units(container).length).toBe(121);
});

test("a backwards window and an unparseable end each say so", async () => {
	const backwards = await render(Gantt, {
		rows: ROWS,
		from: "2027-01-10",
		to: "2027-01-01",
		today: null,
	});
	expect(root(backwards.container).getAttribute("data-invalid")).toBe("backwards");
	expect(invalidBox(backwards.container)?.textContent?.trim()).toBe(
		"This period ends before it starts."
	);

	const garbage = await render(Gantt, {
		rows: ROWS,
		from: "2026-09-01",
		to: "not-a-date",
		today: null,
	});
	expect(root(garbage.container).getAttribute("data-invalid")).toBe("invalid-date");
	expect(invalidBox(garbage.container)?.textContent?.trim()).toBe(
		"This period has a date that could not be read."
	);
});

test("an empty end is not a typo: the window falls back to the bars' extent", async () => {
	const { container } = await render(Gantt, {
		rows: [{ bars: [{ from: "2026-09-04", to: "2026-09-06" }] }],
		from: "",
		to: "",
		today: null,
	});
	expect(root(container).hasAttribute("data-invalid")).toBe(false);
	expect(units(container).map((u) => u.dataset.date)).toEqual([
		"2026-09-04",
		"2026-09-05",
		"2026-09-06",
	]);
});

test("the invalid snippet replaces the message and gets the reason", async () => {
	const invalid = createRawSnippet((problem: () => GanttAxisProblem) => ({
		render: () => {
			const p = problem();
			const detail = p.reason === "too-many-columns" ? `${p.columns}/${p.limit}` : "";
			return `<span data-test="mine">${p.reason} ${detail}</span>`;
		},
	}));
	const { container } = await render(Gantt, {
		rows: ROWS,
		from: "2020-01-01",
		to: "2030-01-01",
		today: null,
		invalid,
	});
	expect(container.querySelector('[data-test="mine"]')?.textContent).toBe(
		"too-many-columns 3654/2000"
	);
	expect(container.querySelector(".stuic-gantt-invalid-message")).toBeNull();
});

test("t rewords the message and is handed the numbers", async () => {
	const t = vi.fn((k: string, values?: unknown) => `${k} ${JSON.stringify(values)}`);
	const { container } = await render(Gantt, {
		rows: ROWS,
		from: "2020-01-01",
		to: "2030-01-01",
		today: null,
		t: t as never,
	});
	expect(invalidBox(container)?.textContent?.trim()).toBe(
		'invalid_too_many_columns {"columns":3654,"limit":2000,"unit":"day"}'
	);
});

test("the chart comes back once the window can be drawn again", async () => {
	const screen = await render(Gantt, {
		rows: ROWS,
		from: "2026-09-10",
		to: "2026-09-01",
		today: null,
	});
	expect(invalidBox(screen.container)).not.toBeNull();
	await screen.rerender({ rows: ROWS, ...WINDOW, today: null });
	await expect.poll(() => units(screen.container).length).toBe(10);
	expect(invalidBox(screen.container)).toBeNull();
	expect(root(screen.container).hasAttribute("data-invalid")).toBe(false);
	expect(bars(screen.container).length).toBe(2);
});

test("unstyled keeps data-invalid and drops the invalid classes", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		from: "2027-01-10",
		to: "2027-01-01",
		today: null,
		unstyled: true,
	});
	expect(root(container).getAttribute("data-invalid")).toBe("backwards");
	expect(invalidBox(container)).toBeNull();
	expect(container.textContent).toContain("This period ends before it starts.");
});

// ============================================================================
// layout — the only assertions here that need the real stylesheet
//
// Everything above is attribute-level and runs without CSS. These three bugs
// were not: the frame sized itself to its own axis instead of its parent, the
// grid layer (which the today line is positioned inside) stopped matching the
// track whenever the axis was narrower than the frame, and a bar label reaching
// past its bar put a horizontal scrollbar on a chart that fit. Importing the
// component's stylesheet is what makes them assertable at all.
// ============================================================================

const WIDE: GanttRow[] = [
	{ label: "r", bars: [{ from: "2026-09-01", to: "2026-09-02" }] },
];

/** Render into a parent of a known width and hand back the measurables. */
async function measure(props: Record<string, unknown>, parentWidth: number) {
	const { container } = await render(Gantt, props as never);
	container.style.width = `${parentWidth}px`;
	// one frame for flex to resolve against the new parent width
	await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	const q = <T extends HTMLElement>(s: string) => container.querySelector<T>(s);
	const w = (s: string) => {
		const el = q(s);
		return el ? Math.round(el.getBoundingClientRect().width) : null;
	};
	const vp = q(".stuic-gantt-viewport")!;
	return {
		parent: Math.round(container.getBoundingClientRect().width),
		viewport: w(".stuic-gantt-viewport"),
		grid: w(".stuic-gantt-grid"),
		units: w(".stuic-gantt-units"),
		track: w(".stuic-gantt-track"),
		unit: w(".stuic-gantt-unit"),
		row: w(".stuic-gantt-row"),
		scrollWidth: vp.scrollWidth,
		hScroll: vp.scrollWidth - vp.clientWidth,
	};
}

test("the frame fills its parent, and a narrow axis grows into it instead of leaving a gutter", async () => {
	// 10 columns × the 2.5rem default = 400px of basis inside a 900px parent
	const m = await measure({ rows: WIDE, ...WINDOW, today: null }, 900);
	expect(m.viewport).toBe(m.parent);
	expect(m.hScroll).toBe(0);
	// the columns shared out the spare width rather than staying at 40px
	expect(m.unit).toBeGreaterThan(40);
	expect(m.track).toBe(m.grid);
	expect(m.units).toBe(m.grid);
});

test("a wide axis keeps its unitWidth and scrolls, still grid-aligned", async () => {
	const m = await measure({ rows: WIDE, ...WINDOW, today: null, unitWidth: 80 }, 300);
	expect(m.viewport).toBe(m.parent);
	expect(m.hScroll).toBeGreaterThan(0);
	expect(m.unit).toBe(80);
	expect(m.track).toBe(800); // 10 × 80, not shrunk
	expect(m.grid).toBe(m.track);
	expect(m.units).toBe(m.track);
	// the rows reach the end of the scroll: their separators, hover and sticky label
	// column live in them (WebKit sized them from the header text, and they stopped short)
	expect(m.row).toBe(m.scrollWidth);
});

test("a label reaching past its bar does not add horizontal scroll", async () => {
	// a milestone on the LAST day: its label always renders outside the bar
	const m = await measure(
		{
			rows: [{ bars: [{ from: "2026-09-10", milestone: true, label: "Go live" }] }],
			...WINDOW,
			today: null,
		},
		900
	);
	expect(m.hScroll).toBe(0);
});

test("unitWidth='fit' never scrolls horizontally, however many columns", async () => {
	const m = await measure(
		{
			rows: WIDE,
			from: "2026-01-01",
			to: "2026-12-31",
			locale: "en-US",
			today: null,
			unitWidth: "fit",
		},
		400
	);
	expect(m.viewport).toBe(m.parent);
	expect(m.hScroll).toBe(0);
	expect(m.grid).toBe(m.units);
});

// ============================================================================
// frame colors — `--stuic-gantt-label-bg` and `--stuic-gantt-header-weekend-bg`
// are read with a fallback to another Gantt token, which only works if that
// fallback is resolved where it is used, not at :root. So the overrides below
// are set on the chart itself, the way a consumer scopes them.
// ============================================================================

const bg = (el: Element | null) => getComputedStyle(el as Element).backgroundColor;

test("by default the left column takes the header's color, not the body's", async () => {
	const root = document.documentElement.style;
	root.setProperty("--stuic-color-surface", "rgb(1, 2, 3)");
	root.setProperty("--stuic-color-background", "rgb(4, 5, 6)");
	try {
		const { container } = await render(Gantt, { rows: ROWS, ...WINDOW, today: null });
		expect(bg(container.querySelector(".stuic-gantt-head"))).toBe("rgb(1, 2, 3)");
		expect(bg(container.querySelector(".stuic-gantt-row-label"))).toBe("rgb(1, 2, 3)");
		expect(bg(container.querySelector(".stuic-gantt-viewport"))).toBe("rgb(4, 5, 6)");
	} finally {
		root.removeProperty("--stuic-color-surface");
		root.removeProperty("--stuic-color-background");
	}
});

test("a header-bg or weekend-bg set on the chart reaches the left column and the header's weekends", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: null,
		style:
			"--stuic-gantt-header-bg: rgb(1, 2, 3); --stuic-gantt-weekend-bg: rgb(4, 5, 6);",
	});
	expect(bg(container.querySelector(".stuic-gantt-row-label"))).toBe("rgb(1, 2, 3)");
	expect(bg(container.querySelector(".stuic-gantt-unit[data-weekend]"))).toBe(
		"rgb(4, 5, 6)"
	);
	expect(bg(container.querySelector(".stuic-gantt-gridline[data-weekend]"))).toBe(
		"rgb(4, 5, 6)"
	);
});

test("label-bg and header-weekend-bg, once set, win and leave the rest alone", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: null,
		style: [
			"--stuic-gantt-header-bg: rgb(1, 2, 3)",
			"--stuic-gantt-weekend-bg: rgb(4, 5, 6)",
			"--stuic-gantt-label-bg: rgb(7, 8, 9)",
			"--stuic-gantt-header-weekend-bg: rgb(10, 11, 12)",
		].join(";"),
	});
	expect(bg(container.querySelector(".stuic-gantt-row-label"))).toBe("rgb(7, 8, 9)");
	expect(bg(container.querySelector(".stuic-gantt-head"))).toBe("rgb(1, 2, 3)");
	expect(bg(container.querySelector(".stuic-gantt-corner"))).toBe("rgb(1, 2, 3)");
	expect(bg(container.querySelector(".stuic-gantt-unit[data-weekend]"))).toBe(
		"rgb(10, 11, 12)"
	);
	// the body's weekend column keeps its own token
	expect(bg(container.querySelector(".stuic-gantt-gridline[data-weekend]"))).toBe(
		"rgb(4, 5, 6)"
	);
});

test("the left column draws the row separators over its own color", async () => {
	// the row's separator lies over the body, where a translucent border can match the
	// left column's color; the label must cover that slot and draw the line itself
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: null,
		style: "--stuic-gantt-border-width: 1px; --stuic-gantt-border-color: rgb(1, 2, 3);",
	});
	const rows = [...container.querySelectorAll<HTMLElement>(".stuic-gantt-row")];
	expect(rows.length).toBe(2);
	for (const row of rows) {
		const label = row.querySelector(".stuic-gantt-row-label")!;
		expect(label.getBoundingClientRect().bottom).toBe(row.getBoundingClientRect().bottom);
		expect(getComputedStyle(label).borderBottomWidth).toBe("1px");
	}
	expect(
		getComputedStyle(rows[0].querySelector(".stuic-gantt-row-label")!).borderBottomColor
	).toBe("rgb(1, 2, 3)");
	// the last row has no separator, so neither has its label
	expect(
		getComputedStyle(rows[1].querySelector(".stuic-gantt-row-label")!).borderBottomColor
	).toBe("rgba(0, 0, 0, 0)");
});

// ============================================================================
// overlap="stack"
// ============================================================================

const BUSY: GanttRow[] = [
	{
		id: "busy",
		label: "Busy",
		description: "three at once",
		bars: [
			{ from: "2026-09-01", to: "2026-09-05", title: "a" },
			{ from: "2026-09-02", to: "2026-09-04", title: "a-inset", inset: true },
			{ from: "2026-09-04", to: "2026-09-08", title: "b" },
			{ from: "2026-09-05", milestone: true, title: "c" },
			{ from: "2026-09-06", to: "2026-09-07", title: "d" },
		],
	},
	{ id: "calm", label: "Calm", bars: [{ from: "2026-09-01", title: "e" }] },
	{ id: "none", label: "None", bars: [] },
];
// No theme here, so no border color, and a border without one is not drawn at all
const FRAME = {
	...WINDOW,
	today: null,
	style: "--stuic-gantt-border-width: 1px; --stuic-gantt-border-color: rgb(1, 2, 3);",
};
const lanes = (c: HTMLElement) =>
	Object.fromEntries(bars(c).map((b) => [b.title, b.dataset.lane]));
const rect = (el: Element) => el.getBoundingClientRect();
const middle = (el: Element) => rect(el).top + rect(el).height / 2;
const titled = (c: HTMLElement, title: string) => bars(c).find((b) => b.title === title)!;

test("by default nothing is stacked, and the markup does not mention it", async () => {
	const { container } = await render(Gantt, { rows: BUSY, ...FRAME });
	expect(root(container).hasAttribute("data-overlap")).toBe(false);
	expect(root(container).hasAttribute("data-row-strip")).toBe(false);
	expect(container.querySelector("[data-lane], [data-strip]")).toBeNull();
	expect(container.innerHTML).not.toContain("--_gantt-lane");
	expect(middle(titled(container, "a"))).toBe(middle(titled(container, "b")));
});

test("stack: bars that share a day are apart, the rest share a lane", async () => {
	const { container } = await render(Gantt, { rows: BUSY, ...FRAME, overlap: "stack" });
	expect(lanes(container)).toEqual({
		a: "0",
		"a-inset": "0",
		b: "1",
		c: "2",
		d: "0",
		e: "0",
	});
	// none of them touch, on the screen and not just by number
	const drawn = bars(container).filter((b) => !b.hasAttribute("data-inset"));
	for (const [i, x] of drawn.entries()) {
		for (const y of drawn.slice(i + 1)) {
			const [p, q] = [rect(x), rect(y)];
			const apart =
				p.bottom <= q.top ||
				q.bottom <= p.top ||
				p.right <= q.left + 0.5 ||
				q.right <= p.left + 0.5;
			expect(apart, `${x.title} and ${y.title}`).toBe(true);
		}
	}
	// the thinner one is in the middle of the bar around it
	expect(middle(titled(container, "a-inset"))).toBe(middle(titled(container, "a")));
});

test("stack: the row grows with its lanes, with the same room above and below", async () => {
	const { container } = await render(Gantt, { rows: BUSY, ...FRAME, overlap: "stack" });
	const tracks = [...container.querySelectorAll(".stuic-gantt-track")].map(rect);
	// 3 lanes × 20px, 2 gaps × 4px, 2 × 10px around
	expect(tracks.map((t) => t.height)).toEqual([88, 40, 40]);
	expect(rect(titled(container, "a")).top - tracks[0].top).toBe(10);
	expect(tracks[0].bottom - rect(titled(container, "b")).bottom).toBe(10 + 24);
	// a single lane is where it is without stacking: in the middle
	expect(rect(titled(container, "e")).top - tracks[1].top).toBe(10);
});

test("stack: the label's first line is level with the first lane, at any row height", async () => {
	for (const size of [
		"",
		"--stuic-gantt-row-height: 5rem;",
		"--stuic-gantt-lane-padding: 1rem;",
	]) {
		const { container, unmount } = await render(Gantt, {
			rows: BUSY,
			...FRAME,
			overlap: "stack",
			style: `${FRAME.style} line-height: 24px; ${size}`,
		});
		const title = container.querySelector(".stuic-gantt-row-title")!;
		expect(Math.abs(middle(title) - middle(titled(container, "a"))), size).toBeLessThan(
			1
		);
		await unmount();
	}
});

test("stack: lanes go by the dates, not by what is in view; a bar out of view has none", async () => {
	const rows: GanttRow[] = [
		{
			bars: [
				// both cut off at the window's start: there the first looks like the longer one
				{ from: "2026-08-30", to: "2026-09-09", title: "later" },
				{ from: "2026-08-20", to: "2026-09-03", title: "earlier" },
				{ from: "2026-08-01", to: "2026-08-31", title: "gone" },
			],
		},
	];
	const { container } = await render(Gantt, { rows, ...FRAME, overlap: "stack" });
	expect(lanes(container)).toEqual({ later: "1", earlier: "0" });
});

test("stack: switched on and off, the lanes come and go", async () => {
	const { container, rerender } = await render(Gantt, { rows: BUSY, ...FRAME });
	await rerender({ overlap: "stack" });
	expect(lanes(container).b).toBe("1");
	await rerender({ overlap: "line" });
	expect(lanes(container).b).toBeUndefined();
});

// ============================================================================
// renderRowStrip
// ============================================================================

const stripCell = createRawSnippet<
	[{ row: GanttRow; rowIndex: number; column: { date: string } }]
>((arg) => ({
	render: () => `<span>${arg().rowIndex}:${arg().row.id}:${arg().column.date}</span>`,
}));
const stripLabel = createRawSnippet<[{ row: GanttRow; rowIndex: number }]>((arg) => ({
	render: () => `<span>load ${arg().row.id} ${arg().rowIndex}</span>`,
}));
const strips = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-strip]")];

test("strip: a cell per column in every row, inside the row", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		today: "2026-09-03",
		renderRowStrip: stripCell,
		renderRowStripLabel: stripLabel,
	} as never);
	const s = strips(container);
	expect(s.map((x) => x.closest("[data-row-id]")!.getAttribute("data-row-id"))).toEqual([
		"a",
		"b",
	]);
	expect(s.every((x) => !x.closest(".stuic-gantt-track"))).toBe(true);
	const cells = [...s[1].children] as HTMLElement[];
	expect(cells.length).toBe(10);
	expect(cells[2].textContent).toBe("1:b:2026-09-03");
	expect(cells.filter((x) => x.hasAttribute("data-today")).length).toBe(1);
	expect(
		cells.filter((x) => x.hasAttribute("data-weekend")).map((x) => x.dataset.date)
	).toEqual(["2026-09-05", "2026-09-06"]);
	expect(
		[...container.querySelectorAll(".stuic-gantt-strip-label")].map((x) =>
			x.textContent!.trim()
		)
	).toEqual(["load a 0", "load b 1"]);
});

test("strip: one cell per week or month column too", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		unit: "week",
		today: null,
		renderRowStrip: stripCell,
	} as never);
	expect([...strips(container)[0].children].map((x) => x.textContent)).toEqual([
		"0:a:2026-08-31",
		"0:a:2026-09-07",
	]);
});

test("strip: the cells are as wide as the columns, whatever the zoom and the labels", async () => {
	for (const props of [
		{ unitWidth: 80 }, // scrolls
		{ unitWidth: 20 }, // stretched to the frame, with text wider than a column
		{ unitWidth: "fit" },
		{ labels: false },
		{ overlap: "stack" },
	]) {
		const { container, unmount } = await render(Gantt, {
			rows: ROWS,
			...FRAME,
			renderRowStrip: stripCell,
			...props,
		} as never);
		container.style.width = "600px";
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		const sides = (els: Iterable<Element>) =>
			[...els].map((x) => [rect(x).left, rect(x).right].map(Math.round));
		const header = sides(units(container));
		const hint = JSON.stringify(props);
		for (const s of strips(container)) expect(sides(s.children), hint).toEqual(header);
		const vp = container.querySelector(".stuic-gantt-viewport")!;
		for (const row of container.querySelectorAll(".stuic-gantt-row")) {
			expect(Math.round(rect(row).width), hint).toBe(vp.scrollWidth);
		}
		if (props.unitWidth !== 80) expect(vp.scrollWidth, hint).toBe(vp.clientWidth);
		await unmount();
	}
});

test("strip: both cells of the left column stay put while the rest scrolls", async () => {
	const { container } = await render(Gantt, {
		rows: ROWS,
		...FRAME,
		unitWidth: 80,
		renderRowStrip: stripCell, // and no label for it: the column is covered all the same
	} as never);
	container.style.width = "400px";
	const vp = container.querySelector<HTMLElement>(".stuic-gantt-viewport")!;
	vp.scrollLeft = 250;
	await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	expect(vp.scrollLeft).toBe(250);
	const left = rect(vp).left + vp.clientLeft;
	const rows = [...container.querySelectorAll(".stuic-gantt-row")];
	for (const row of rows) {
		const label = rect(row.querySelector(".stuic-gantt-row-label")!);
		const below = rect(row.querySelector(".stuic-gantt-strip-label")!);
		expect([label.left, label.width]).toEqual([left, 192]);
		expect([below.left, below.width]).toEqual([left, 192]);
		// one column from top to bottom, over the row's separator too
		expect(below.top).toBe(label.bottom);
		expect(below.bottom).toBe(rect(row).bottom);
		expect(rect(strips(container)[0]).left).toBe(left + 192 - 250);
	}
});

test("strip: the track keeps the row's minimum height, the strip is on top of it", async () => {
	const { container } = await render(Gantt, {
		rows: BUSY.map((r) => ({ ...r, label: undefined })),
		...FRAME,
		renderRowStrip: stripCell,
	} as never);
	for (const t of container.querySelectorAll(".stuic-gantt-track")) {
		expect(rect(t).height).toBe(40);
		expect(rect(t.nextElementSibling!).top).toBe(rect(t).bottom);
	}
	expect(container.querySelector(".stuic-gantt-strip-label")).toBeNull();
});

test("strip and lanes, unstyled: the data contract and no classes", async () => {
	const { container } = await render(Gantt, {
		rows: BUSY,
		...FRAME,
		unstyled: true,
		overlap: "stack",
		renderRowStrip: stripCell,
		renderRowStripLabel: stripLabel,
	} as never);
	const rootEl = container.querySelector('[data-overlap="stack"][data-row-strip]')!;
	expect(rootEl).not.toBeNull();
	expect(rootEl.querySelectorAll("[data-lane]").length).toBe(6);
	expect(strips(container).length).toBe(3);
	expect(container.innerHTML).not.toContain("stuic-gantt-strip");
});
