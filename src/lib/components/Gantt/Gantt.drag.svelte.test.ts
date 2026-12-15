import { render } from "vitest-browser-svelte";
import { userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import Gantt, { type GanttRow } from "./Gantt.svelte";
// dragging is about where things are, so all of it needs the real layout
import "./index.css";

// 10 day columns, 40px each (the frame is made to fit them exactly)
const WINDOW = { from: "2026-09-01", to: "2026-09-10", locale: "en-US", today: null };

const ROWS: GanttRow[] = [
	{ id: "a", bars: [{ from: "2026-09-01", to: "2026-09-02", label: "One" }] },
	{ id: "b", bars: [{ from: "2026-09-05", to: "2026-09-06", label: "Two" }] },
];

const track = (c: HTMLElement, row: number) =>
	c.querySelectorAll<HTMLElement>(".stuic-gantt-track")[row];
const bar = (c: HTMLElement, row: number) =>
	track(c, row).querySelector<HTMLElement>(".stuic-gantt-bar")!;
const viewport = (c: HTMLElement) =>
	c.querySelector<HTMLElement>(".stuic-gantt-viewport")!;
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".stuic-gantt")!;
const frames = (n = 2) =>
	new Promise<void>((resolve) => {
		const next = () => (n-- > 0 ? requestAnimationFrame(next) : resolve());
		next();
	});

/** Client point in a row: `column` may be fractional (`2.5` = the middle of the third). */
function at(c: HTMLElement, row: number, column: number, columns = 10) {
	const r = track(c, row).getBoundingClientRect();
	return { x: r.left + (r.width / columns) * column, y: r.top + r.height / 2 };
}

type Point = { x: number; y: number };
const fire = (target: EventTarget, type: string, p: Point, init: PointerEventInit = {}) =>
	target.dispatchEvent(
		new PointerEvent(type, {
			bubbles: true,
			cancelable: true,
			pointerId: 1,
			pointerType: "mouse",
			isPrimary: true,
			button: type === "pointermove" ? -1 : 0,
			buttons: type === "pointerup" ? 0 : 1,
			clientX: p.x,
			clientY: p.y,
			...init,
		})
	);
const click = (target: EventTarget, p: Point) =>
	target.dispatchEvent(
		new MouseEvent("click", {
			bubbles: true,
			cancelable: true,
			clientX: p.x,
			clientY: p.y,
		})
	);

/** What a browser sends for a whole drag, the click after the release included. */
async function drag(target: HTMLElement, from: Point, to: Point) {
	fire(target, "pointerdown", from);
	fire(target, "pointermove", { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
	fire(target, "pointermove", to);
	await frames();
	fire(target, "pointerup", to);
	click(target, to);
	await frames();
}

async function chart(props: Record<string, unknown> = {}, width = 402) {
	const { container, ...rest } = await render(Gantt, {
		rows: ROWS,
		...WINDOW,
		style: "--stuic-gantt-border-width: 1px;",
		...props,
	} as never);
	container.style.width = `${width}px`;
	await frames();
	return { container, ...rest };
}

const dates = (fn: ReturnType<typeof vi.fn>) =>
	fn.mock.calls.map(([d]) => [d.from, d.to, d.days, d.row.id]);

// a drag a failed test left open must not reach into the next one
afterEach(() => void fire(window, "pointercancel", { x: 0, y: 0 }));

// ============================================================================
// onSelectRange
// ============================================================================

test("without onSelectRange a track is inert", async () => {
	const { container } = await chart();
	const p = at(container, 0, 5.5);
	fire(track(container, 0), "pointerdown", p);
	fire(track(container, 0), "pointermove", { ...p, x: p.x + 60 });
	await frames();
	expect(root(container).hasAttribute("data-dragging")).toBe(false);
	expect(root(container).hasAttribute("data-select-range")).toBe(false);
	expect(getComputedStyle(track(container, 0)).cursor).toBe("auto");
});

test("a real click selects one column, once", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const r = track(container, 1).getBoundingClientRect();
	await userEvent.click(track(container, 1), {
		position: { x: (r.width / 10) * 2.5, y: r.height / 2 },
	});
	expect(dates(onSelectRange)).toEqual([["2026-09-03", "2026-09-03", 1, "b"]]);
	expect(onSelectRange.mock.calls[0][0].rowIndex).toBe(1);
});

test("a real mouse drag selects every column touched, and its click is not a second call", async () => {
	const onSelectRange = vi.fn();
	const onclick = vi.fn();
	const { container } = await chart({ onSelectRange, onclick });
	const r = track(container, 0).getBoundingClientRect();
	const position = (column: number) => ({ x: (r.width / 10) * column, y: r.height / 2 });
	await userEvent.dragAndDrop(track(container, 0), track(container, 0), {
		sourcePosition: position(3.5),
		targetPosition: position(6.5),
	});
	await frames();
	expect(dates(onSelectRange)).toEqual([["2026-09-04", "2026-09-07", 4, "a"]]);
	expect(onclick).not.toHaveBeenCalled();
	// and the next click is a click again
	await userEvent.click(track(container, 0), { position: position(8.5) });
	expect(onSelectRange).toHaveBeenCalledTimes(2);
	expect(onclick).toHaveBeenCalledOnce();
});

test("dragging backwards reports the same ordered range", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	await drag(track(container, 0), at(container, 0, 8.5), at(container, 0, 3.5));
	expect(dates(onSelectRange)).toEqual([["2026-09-04", "2026-09-09", 6, "a"]]);
});

test("the range stays in the row of the press, and stops at the ends of the track", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const to = at(container, 1, 9);
	await drag(track(container, 0), at(container, 0, 7.5), { x: to.x + 500, y: to.y });
	expect(dates(onSelectRange)).toEqual([["2026-09-08", "2026-09-10", 3, "a"]]);
});

test("week columns come whole", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange, unit: "week" }); // 2 columns
	await drag(track(container, 1), at(container, 1, 0.2, 2), at(container, 1, 1.8, 2));
	expect(dates(onSelectRange)).toEqual([["2026-08-31", "2026-09-13", 14, "b"]]);
});

test("while dragging: the range, its dates, and the row are marked; after it nothing is", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const t = track(container, 0);
	fire(t, "pointerdown", at(container, 0, 3.5));
	await frames();
	// a press is not a drag yet
	expect(container.querySelector(".stuic-gantt-range")).toBeNull();

	fire(t, "pointermove", at(container, 0, 5.5));
	await frames();
	const range = t.querySelector<HTMLElement>(".stuic-gantt-range")!;
	expect(range.style.left).toBe("30%");
	expect(range.style.width).toBe("30%");
	expect(container.querySelector("[data-drag-label]")!.textContent!.trim()).toBe(
		"Sep 4 – 6, 2026"
	);
	expect(root(container).getAttribute("data-dragging")).toBe("range");
	expect(
		[...container.querySelectorAll("[data-drag-target]")].map((r) =>
			r.getAttribute("data-row-id")
		)
	).toEqual(["a"]);
	// the label must not be a reason for the chart to scroll
	const vp = viewport(container);
	expect(vp.scrollHeight).toBe(vp.clientHeight);

	fire(t, "pointerup", at(container, 0, 5.5));
	await frames();
	expect(container.querySelector(".stuic-gantt-range, [data-drag-label]")).toBeNull();
	expect(root(container).hasAttribute("data-dragging")).toBe(false);
	expect(onSelectRange).toHaveBeenCalledOnce();
});

test("a bar with a click of its own keeps it; any other bar is a part of the track", async () => {
	const onSelect = vi.fn();
	const onSelectRange = vi.fn();
	const rows: GanttRow[] = [
		{
			id: "a",
			bars: [
				{ from: "2026-09-01", to: "2026-09-02" },
				{ from: "2026-09-05", to: "2026-09-06", disabled: true },
			],
		},
	];
	const { container, rerender } = await chart({ rows, onSelect, onSelectRange });
	const button = bar(container, 0);
	expect(button.tagName).toBe("BUTTON");
	click(button, at(container, 0, 0.5));
	await drag(button, at(container, 0, 0.5), at(container, 0, 4.5));
	expect(onSelect).toHaveBeenCalled();
	expect(onSelectRange).not.toHaveBeenCalled();

	// disabled: nothing of its own to click
	const disabled = container.querySelector<HTMLElement>("[data-disabled]")!;
	click(disabled, at(container, 0, 4.5));
	expect(dates(onSelectRange)).toEqual([["2026-09-05", "2026-09-05", 1, "a"]]);

	// and without onSelect no bar has
	await rerender({ onSelect: undefined });
	click(bar(container, 0), at(container, 0, 0.5));
	expect(onSelectRange).toHaveBeenCalledTimes(2);
});

test("Escape gives the drag up, keeps the key to itself, and the release does nothing", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const t = track(container, 0);
	const outside = vi.fn();
	document.addEventListener("keydown", outside);
	try {
		fire(t, "pointerdown", at(container, 0, 3.5));
		fire(t, "pointermove", at(container, 0, 6.5));
		await frames();
		const esc = new KeyboardEvent("keydown", {
			key: "Escape",
			bubbles: true,
			cancelable: true,
		});
		document.body.dispatchEvent(esc);
		expect(esc.defaultPrevented).toBe(true);
		expect(outside).not.toHaveBeenCalled();
		// the button is still down, and moving it does not bring the range back
		fire(t, "pointermove", at(container, 0, 7.5));
		await frames();
		expect(container.querySelector(".stuic-gantt-range")).toBeNull();
		fire(t, "pointerup", at(container, 0, 7.5));
		click(t, at(container, 0, 7.5));
		expect(onSelectRange).not.toHaveBeenCalled();

		// with no drag on, Escape is not the chart's
		await frames();
		document.body.dispatchEvent(
			new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
		);
		expect(outside).toHaveBeenCalledOnce();
	} finally {
		document.removeEventListener("keydown", outside);
	}
});

test("a finger does not drag (that is how the chart scrolls), but its tap selects", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const t = track(container, 0);
	const touch = { pointerType: "touch" };
	fire(t, "pointerdown", at(container, 0, 3.5), touch);
	fire(t, "pointermove", at(container, 0, 6.5), touch);
	await frames();
	expect(container.querySelector(".stuic-gantt-range")).toBeNull();
	fire(t, "pointercancel", at(container, 0, 6.5), touch);
	expect(onSelectRange).not.toHaveBeenCalled();

	click(t, at(container, 0, 3.5));
	expect(dates(onSelectRange)).toEqual([["2026-09-04", "2026-09-04", 1, "a"]]);
});

test("only the main button drags, and a release nobody saw ends the drag", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	const t = track(container, 0);
	fire(t, "pointerdown", at(container, 0, 3.5), { button: 2, buttons: 2 });
	fire(t, "pointermove", at(container, 0, 6.5), { buttons: 2 });
	await frames();
	expect(container.querySelector(".stuic-gantt-range")).toBeNull();

	fire(t, "pointerdown", at(container, 0, 3.5));
	fire(t, "pointermove", at(container, 0, 6.5));
	await frames();
	expect(container.querySelector(".stuic-gantt-range")).not.toBeNull();
	fire(t, "pointermove", at(container, 0, 7.5), { buttons: 0 });
	await frames();
	expect(container.querySelector(".stuic-gantt-range")).toBeNull();
	expect(onSelectRange).not.toHaveBeenCalled();
});

test("held at the edge the chart scrolls, and the range grows past what was in view", async () => {
	const onSelectRange = vi.fn();
	// 10 × 80px columns in a 300px frame, behind a 100px label column
	const { container } = await chart(
		{
			rows: ROWS.map((r) => ({ ...r, label: r.id })),
			onSelectRange,
			unitWidth: 80,
			style: "--stuic-gantt-label-width: 100px;",
		},
		300
	);
	const t = track(container, 0);
	const vp = viewport(container);
	const y = at(container, 0, 0).y;
	const right = vp.getBoundingClientRect().right;
	fire(t, "pointerdown", at(container, 0, 0.5));
	fire(t, "pointermove", { x: right - 2, y });
	await expect.poll(() => vp.scrollLeft).toBe(vp.scrollWidth - vp.clientWidth);
	await frames();
	expect(container.querySelector("[data-drag-label]")!.textContent!.trim()).toBe(
		"Sep 1 – 10, 2026"
	);

	// back over the label column: that is the left edge, not the days hidden behind it
	fire(t, "pointermove", { x: right - 150, y });
	await frames();
	const label = container.querySelector(".stuic-gantt-corner")!.getBoundingClientRect();
	expect(right - 150).toBeGreaterThan(label.right);
	fire(t, "pointerup", { x: right - 150, y });
	await frames();
	const [detail] = onSelectRange.mock.calls[0];
	expect(detail.from).toBe("2026-09-01");
	// scrolled to the end, 150px from the right is the second column from there
	expect(detail.to).toBe("2026-09-09");
});

test("days scrolled behind the label column are not selected by pointing at it", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart(
		{
			rows: ROWS.map((r) => ({ ...r, label: r.id })),
			onSelectRange,
			unitWidth: 80,
			style: "--stuic-gantt-label-width: 100px;",
		},
		300
	);
	const t = track(container, 0);
	const vp = viewport(container);
	vp.scrollLeft = 320; // four columns
	await frames();
	const from = at(container, 0, 5.5);
	fire(t, "pointerdown", from);
	// released right away, before the edge had a chance to scroll
	const to = { x: vp.getBoundingClientRect().left + 10, y: from.y };
	fire(t, "pointermove", to);
	fire(t, "pointerup", to);
	expect(dates(onSelectRange)).toEqual([["2026-09-05", "2026-09-06", 2, "a"]]);
});

test("a drag that starts at the edge and heads inwards does not scroll", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange, unitWidth: 80 }, 300);
	const t = track(container, 0);
	const vp = viewport(container);
	const y = at(container, 0, 0).y;
	const right = vp.getBoundingClientRect().right;
	fire(t, "pointerdown", { x: right - 4, y });
	fire(t, "pointermove", { x: right - 14, y });
	await frames(10);
	expect(vp.scrollLeft).toBe(0);
});

test("rows replaced in the middle of a drag: the callback gets the new row", async () => {
	const onSelectRange = vi.fn();
	const { container, rerender } = await chart({ onSelectRange });
	const t = track(container, 1);
	fire(t, "pointerdown", at(container, 1, 1.5));
	fire(t, "pointermove", at(container, 1, 3.5));
	await frames();
	const fresh: GanttRow = { id: "b", bars: [], data: "fresh" };
	await rerender({ rows: [fresh, ROWS[0]] });
	fire(track(container, 0), "pointerup", at(container, 0, 3.5));
	expect(dates(onSelectRange)).toEqual([["2026-09-02", "2026-09-04", 3, "b"]]);
	expect(onSelectRange.mock.calls[0][0]).toMatchObject({
		rowIndex: 0,
		row: { data: "fresh" },
	});
});

test("the row removed, the window gone, or the chart unmounted: the drag ends quietly", async () => {
	const onSelectRange = vi.fn();
	const { container, rerender, unmount } = await chart({ onSelectRange });
	const start = async () => {
		fire(track(container, 0), "pointerdown", at(container, 0, 3.5));
		fire(track(container, 0), "pointermove", at(container, 0, 5.5));
		await frames();
		expect(root(container).getAttribute("data-dragging")).toBe("range");
	};
	const end = async () => {
		fire(window, "pointerup", { x: 100, y: 100 });
		await frames();
		expect(onSelectRange).not.toHaveBeenCalled();
	};

	await start();
	await rerender({ rows: [ROWS[1]] });
	await end();

	await rerender({ rows: ROWS });
	await start();
	await rerender({ to: "2026-08-01" });
	await frames();
	expect(root(container).hasAttribute("data-dragging")).toBe(false);
	await end();

	await rerender({ to: "2026-09-10" });
	await start();
	await unmount();
	await end();
});

test("unstyled: the same callbacks, the data contract, and no classes", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({
		onSelectRange,
		unstyled: true,
		classTrack: "stuic-gantt-track", // the helpers here look it up by this
	});
	const t = track(container, 0);
	// no stylesheet rule gives an empty-handed track a height of its own
	t.style.height = "40px";
	fire(t, "pointerdown", at(container, 0, 3.5));
	fire(t, "pointermove", at(container, 0, 5.5));
	await frames();
	const range = container.querySelector<HTMLElement>("[data-range]")!;
	expect(range.getAttribute("class")).toBeNull();
	expect(range.style.left).toBe("30%");
	expect(container.querySelector("[data-drag-label]")!.getAttribute("class")).toBeNull();
	fire(t, "pointerup", at(container, 0, 5.5));
	expect(dates(onSelectRange)).toEqual([["2026-09-04", "2026-09-06", 3, "a"]]);
});
