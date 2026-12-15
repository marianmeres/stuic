import { render } from "vitest-browser-svelte";
import { createRawSnippet } from "svelte";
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
const via = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.map(([d]) => d.via);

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
	expect(via(onSelectRange)).toEqual(["click"]);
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
	expect(via(onSelectRange)).toEqual(["drag", "click"]);
});

test("a drag inside one column has the dates of a click, and says that it was a drag", async () => {
	const onSelectRange = vi.fn();
	const { container } = await chart({ onSelectRange });
	await drag(track(container, 0), at(container, 0, 3.2), at(container, 0, 3.8));
	click(track(container, 0), at(container, 0, 3.5));
	const day = ["2026-09-04", "2026-09-04", 1, "a"];
	expect(dates(onSelectRange)).toEqual([day, day]);
	expect(via(onSelectRange)).toEqual(["drag", "click"]);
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
	expect(via(onSelectRange)).toEqual(["click"]);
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

// ============================================================================
// onMoveBar
// ============================================================================

const moves = (fn: ReturnType<typeof vi.fn>) =>
	fn.mock.calls.map(([d]) => [d.from, d.to, d.shiftDays, d.row.id, d.toRow.id]);
const ghost = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-ghost]");

test("without onMoveBar a bar does not move", async () => {
	const { container } = await chart({ onSelect: () => {} });
	expect(bar(container, 0).hasAttribute("data-movable")).toBe(false);
	fire(bar(container, 0), "pointerdown", at(container, 0, 0.5));
	fire(bar(container, 0), "pointermove", at(container, 0, 4.5));
	await frames();
	expect(ghost(container)).toBeNull();
});

test("a real mouse drag moves a bar by whole days; it is not a click on it as well", async () => {
	const onMoveBar = vi.fn();
	const onSelect = vi.fn();
	const onSelectRange = vi.fn();
	const { container } = await chart({ onMoveBar, onSelect, onSelectRange });
	const r = track(container, 1).getBoundingClientRect();
	const col = r.width / 10;
	await userEvent.dragAndDrop(bar(container, 1), track(container, 1), {
		sourcePosition: { x: col * 0.5, y: 5 },
		targetPosition: { x: col * 6.5, y: r.height / 2 },
	});
	await frames();
	expect(moves(onMoveBar)).toEqual([["2026-09-07", "2026-09-08", 2, "b", "b"]]);
	const [detail] = onMoveBar.mock.calls[0];
	expect(detail.bar).toBe(ROWS[1].bars[0]); // yours, untouched
	expect(detail).toMatchObject({ barIndex: 0, rowIndex: 1, toRowIndex: 1 });
	expect(onSelect).not.toHaveBeenCalled();
	expect(onSelectRange).not.toHaveBeenCalled();

	// a plain click is still the bar's, and nobody else's
	await userEvent.click(bar(container, 1));
	expect(onSelect).toHaveBeenCalledOnce();
	expect(onMoveBar).toHaveBeenCalledOnce();
	expect(onSelectRange).not.toHaveBeenCalled();
});

test("while moving: a ghost with the new dates, the bar itself faded in its place", async () => {
	const { container } = await chart({ onMoveBar: vi.fn() });
	const b = bar(container, 1);
	fire(b, "pointerdown", at(container, 1, 4.5));
	fire(b, "pointermove", at(container, 1, 1.5));
	await frames();
	expect(b.style.left).toBe("40%");
	expect(b.hasAttribute("data-moving")).toBe(true);
	expect(ghost(container)!.style.left).toBe("10%");
	expect(ghost(container)!.style.width).toBe("20%");
	expect(ghost(container)!.textContent!.trim()).toBe("Two");
	expect(container.querySelector("[data-drag-label]")!.textContent!.trim()).toBe(
		"Sep 2 – 3, 2026"
	);
	expect(root(container).getAttribute("data-dragging")).toBe("move");

	fire(b, "pointerup", at(container, 1, 1.5));
	await frames();
	// nobody updated `rows`, so nothing has changed
	expect(ghost(container)).toBeNull();
	expect(b.hasAttribute("data-moving")).toBe(false);
	expect(b.style.left).toBe("40%");
});

test("rows updated in the callback: the bar is in its new place", async () => {
	let rows = ROWS;
	const onMoveBar = vi.fn(({ barIndex, rowIndex, from, to }) => {
		rows = rows.map((row, i) =>
			i === rowIndex
				? {
						...row,
						bars: row.bars.map((b, j) => (j === barIndex ? { ...b, from, to } : b)),
					}
				: row
		);
		return rerender({ rows });
	});
	const { container, rerender } = await chart({ onMoveBar });
	await drag(bar(container, 1), at(container, 1, 4.5), at(container, 1, 5.5));
	expect(bar(container, 1).style.left).toBe("50%");
	await drag(bar(container, 1), at(container, 1, 5.5), at(container, 1, 6.5));
	expect(bar(container, 1).style.left).toBe("60%");
	expect(moves(onMoveBar).at(-1)).toEqual(["2026-09-07", "2026-09-08", 1, "b", "b"]);
});

test("dropped where it was, or given up with Escape: no callback", async () => {
	const onMoveBar = vi.fn();
	const { container } = await chart({ onMoveBar });
	const b = bar(container, 1);
	fire(b, "pointerdown", at(container, 1, 4.5));
	fire(b, "pointermove", at(container, 1, 8.5));
	fire(b, "pointermove", at(container, 1, 4.6));
	fire(b, "pointerup", at(container, 1, 4.6));
	expect(onMoveBar).not.toHaveBeenCalled();

	fire(b, "pointerdown", at(container, 1, 4.5));
	fire(b, "pointermove", at(container, 1, 8.5));
	document.body.dispatchEvent(
		new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
	);
	fire(b, "pointerup", at(container, 1, 8.5));
	expect(onMoveBar).not.toHaveBeenCalled();
});

test("a bar cannot be dropped out of view, however far it is dragged", async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = [{ id: "a", bars: [{ from: "2026-09-04" }] }];
	const { container } = await chart({ rows, onMoveBar });
	// Held by its left edge and pulled to the right end of the track, that is closer to
	// seven days than to six, and seven would be the 11th: past the window, so gone.
	const left = at(container, 0, 3.1);
	await drag(bar(container, 0), left, { x: left.x + 900, y: left.y });
	expect(moves(onMoveBar)).toEqual([["2026-09-10", "2026-09-10", 6, "a", "a"]]);
	// and the other way around
	onMoveBar.mockClear();
	const right = at(container, 0, 3.9);
	await drag(bar(container, 0), right, { x: right.x - 900, y: right.y });
	expect(moves(onMoveBar)).toEqual([["2026-09-01", "2026-09-01", -3, "a", "a"]]);
});

test("a bar that reaches past the window moves with its real dates", async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = [
		{ id: "a", bars: [{ from: "2026-08-20", to: "2026-09-04" }] },
	];
	const { container } = await chart({ rows, onMoveBar });
	await drag(bar(container, 0), at(container, 0, 3.5), at(container, 0, 5.5));
	expect(moves(onMoveBar)).toEqual([["2026-08-22", "2026-09-06", 2, "a", "a"]]);
});

test("week and month columns: still by days, with the length kept", async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = [
		{ id: "a", bars: [{ from: "2026-01-20", to: "2026-02-10" }] },
	];
	const { container } = await chart(
		{ rows, onMoveBar, unit: "month", from: "2026-01-01", to: "2026-04-30" },
		802 // 4 columns, 200px each
	);
	// from the middle of January the 25th to the middle of March the 1st: 35 days
	const from = at(container, 0, 24.5 / 31, 4);
	const to = at(container, 0, 2 + 0.5 / 31, 4);
	await drag(bar(container, 0), from, to);
	expect(moves(onMoveBar)).toEqual([["2026-02-24", "2026-03-17", 35, "a", "a"]]);
});

test("what moves: milestones and links do; disabled and movable: false do not", async () => {
	const onMoveBar = vi.fn();
	const onSelectRange = vi.fn();
	const rows: GanttRow[] = [
		{ id: "m", bars: [{ from: "2026-09-03", milestone: true, label: "Go" }] },
		{ id: "l", bars: [{ from: "2026-09-03", to: new Date(2026, 8, 4), href: "#x" }] },
		{ id: "d", bars: [{ from: "2026-09-03", disabled: true }] },
		{ id: "p", bars: [{ from: "2026-09-03", movable: false }] },
	];
	const { container } = await chart({ rows, onMoveBar, onSelectRange });
	for (let i = 0; i < 4; i++) {
		await drag(bar(container, i), at(container, i, 2.5), at(container, i, 4.5));
	}
	expect(moves(onMoveBar)).toEqual([
		["2026-09-05", "2026-09-05", 2, "m", "m"],
		["2026-09-05", "2026-09-06", 2, "l", "l"],
	]);
	// the other two have nothing of their own, so they are a part of the track
	expect(dates(onSelectRange).map((d) => d[3])).toEqual(["d", "p"]);
});

test("a finger does not move a bar, its tap still selects it", async () => {
	const onMoveBar = vi.fn();
	const onSelect = vi.fn();
	const { container } = await chart({ onMoveBar, onSelect });
	const b = bar(container, 1);
	fire(b, "pointerdown", at(container, 1, 4.5), { pointerType: "touch" });
	fire(b, "pointermove", at(container, 1, 7.5), { pointerType: "touch" });
	await frames();
	expect(ghost(container)).toBeNull();
	fire(b, "pointerup", at(container, 1, 7.5), { pointerType: "touch" });
	expect(onMoveBar).not.toHaveBeenCalled();
	click(b, at(container, 1, 4.5));
	expect(onSelect).toHaveBeenCalledOnce();
});

test("only moveAcrossRows lets a bar into another row", async () => {
	const onMoveBar = vi.fn();
	const { container, rerender } = await chart({ onMoveBar });
	await drag(bar(container, 1), at(container, 1, 4.5), at(container, 0, 5.5));
	expect(moves(onMoveBar)).toEqual([["2026-09-06", "2026-09-07", 1, "b", "b"]]);

	onMoveBar.mockClear();
	await rerender({ moveAcrossRows: true });
	const b = bar(container, 1);
	fire(b, "pointerdown", at(container, 1, 4.5));
	fire(b, "pointermove", at(container, 0, 5.5));
	await frames();
	expect(track(container, 0).contains(ghost(container))).toBe(true);
	expect(container.querySelector("[data-drag-target]")!.getAttribute("data-row-id")).toBe(
		"a"
	);
	fire(b, "pointerup", at(container, 0, 5.5));
	expect(moves(onMoveBar)).toEqual([["2026-09-06", "2026-09-07", 1, "b", "a"]]);
	expect(onMoveBar.mock.calls[0][0]).toMatchObject({ rowIndex: 1, toRowIndex: 0 });

	// another row on the same days is a move too
	onMoveBar.mockClear();
	await drag(b, at(container, 1, 4.5), at(container, 0, 4.5));
	expect(moves(onMoveBar)).toEqual([["2026-09-05", "2026-09-06", 0, "b", "a"]]);
});

test("rows without an id: the first one is a place to drop in like any other", async () => {
	const onMoveBar = vi.fn();
	const rows = ROWS.map(({ bars }) => ({ bars }));
	const { container } = await chart({ rows, onMoveBar, moveAcrossRows: true });
	await drag(bar(container, 1), at(container, 1, 4.5), at(container, 0, 4.5));
	expect(onMoveBar.mock.calls[0][0]).toMatchObject({ rowIndex: 1, toRowIndex: 0 });
	// far past the last row is the last row
	const p = at(container, 1, 0.5);
	await drag(bar(container, 0), at(container, 0, 0.5), { x: p.x, y: p.y + 400 });
	expect(onMoveBar.mock.calls[1][0]).toMatchObject({ rowIndex: 0, toRowIndex: 1 });
});

test("with moveAcrossRows the chart scrolls down to rows that are not in view", async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = Array.from({ length: 12 }, (_, i) => ({
		id: `r${i}`,
		bars: i ? [] : [{ from: "2026-09-05" }],
	}));
	const style = "--stuic-gantt-max-height: 200px;";
	const { container } = await chart({ rows, onMoveBar, moveAcrossRows: true, style });
	const vp = viewport(container);
	expect(vp.scrollHeight).toBeGreaterThan(vp.clientHeight);
	const b = bar(container, 0);
	const p = at(container, 0, 4.5);
	const bottom = { x: p.x, y: vp.getBoundingClientRect().bottom + 20 };
	fire(b, "pointerdown", p);
	fire(b, "pointermove", bottom);
	await expect.poll(() => vp.scrollTop).toBe(vp.scrollHeight - vp.clientHeight);
	await frames();
	fire(b, "pointerup", bottom);
	expect(moves(onMoveBar)).toEqual([["2026-09-05", "2026-09-05", 0, "r0", "r11"]]);
});

test('moveAcrossRows="only": the bar changes rows and keeps its days', async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = [
		{ id: "a", label: "Ann", bars: [] },
		// reaches past the window: the dates reported are still all its own
		{ id: "b", label: "Bob", bars: [{ from: "2026-08-20", to: "2026-09-02" }] },
		{ id: "c", bars: [] },
	];
	const { container } = await chart({ rows, onMoveBar, moveAcrossRows: "only" });
	const b = bar(container, 1);
	const label = () => container.querySelector("[data-drag-label]")?.textContent?.trim();

	await hold(b, at(container, 1, 0.5), at(container, 0, 6.5));
	expect(track(container, 0).contains(ghost(container))).toBe(true);
	expect(ghost(container)!.style.left).toBe("0%");
	expect(ghost(container)!.style.width).toBe("20%");
	expect(label()).toBe("Ann");

	// a row without a label has nothing to say: no empty box at the pointer
	fire(b, "pointermove", at(container, 2, 6.5));
	await frames();
	expect(track(container, 2).contains(ghost(container))).toBe(true);
	expect(label()).toBeUndefined();

	fire(b, "pointerup", at(container, 0, 6.5));
	await frames();
	expect(moves(onMoveBar)).toEqual([["2026-08-20", "2026-09-02", 0, "b", "a"]]);

	// sideways in its own row is not a move
	await hold(b, at(container, 1, 0.5), at(container, 1, 6.5));
	expect(label()).toBe("Bob");
	fire(b, "pointerup", at(container, 1, 6.5));
	expect(onMoveBar).toHaveBeenCalledOnce();
});

test('moveAcrossRows="only": at the edges the chart scrolls up and down, not sideways', async () => {
	const rows: GanttRow[] = Array.from({ length: 12 }, (_, i) => ({
		id: `r${i}`,
		bars: i ? [] : [{ from: "2026-09-01" }],
	}));
	const props = { rows, onMoveBar: vi.fn(), unitWidth: 80 };
	const style = "--stuic-gantt-max-height: 200px;";
	const { container, rerender } = await chart(
		{ ...props, style, moveAcrossRows: "only" },
		300
	);
	const vp = viewport(container);
	const b = bar(container, 0);
	const r = vp.getBoundingClientRect();
	const corner = { x: r.right + 20, y: r.bottom + 20 };
	const end = () => vp.scrollHeight - vp.clientHeight;

	await hold(b, at(container, 0, 0.5), corner);
	await expect.poll(() => vp.scrollTop).toBe(end());
	expect(vp.scrollLeft).toBe(0);
	fire(b, "pointercancel", corner);

	// the same drag does scroll sideways where the days can change
	vp.scrollTop = 0;
	await rerender({ moveAcrossRows: true });
	await hold(b, at(container, 0, 0.5), corner);
	await expect.poll(() => vp.scrollTop).toBe(end());
	expect(vp.scrollLeft).toBeGreaterThan(0);
});

test("a long row label at the pointer is cut off, the dates never are", async () => {
	const long = "A row with a label that goes on and on, ".repeat(5);
	const rows = ROWS.map((r) => ({ ...r, label: long }));
	const { container, rerender } = await chart({
		rows,
		labels: false,
		onMoveBar: vi.fn(),
		moveAcrossRows: "only",
	});
	const label = () => container.querySelector<HTMLElement>("[data-drag-label]")!;
	const b = bar(container, 1);
	await hold(b, at(container, 1, 4.5), at(container, 0, 4.5));
	expect(label().offsetWidth).toBe(320); // 20rem: more than half of this chart
	expect(label().scrollWidth).toBeGreaterThan(label().clientWidth);
	fire(b, "pointercancel", at(container, 0, 4.5));

	await rerender({ moveAcrossRows: true });
	await hold(b, at(container, 1, 4.5), at(container, 0, 4.5));
	expect(label().scrollWidth).toBe(label().clientWidth);
});

test("the bar removed in the middle of a move: nothing to report", async () => {
	const onMoveBar = vi.fn();
	const { container, rerender } = await chart({ onMoveBar });
	fire(bar(container, 1), "pointerdown", at(container, 1, 4.5));
	fire(bar(container, 1), "pointermove", at(container, 1, 6.5));
	await frames();
	await rerender({ rows: [ROWS[0], { id: "b", bars: [] }] });
	expect(ghost(container)).toBeNull();
	fire(window, "pointerup", at(container, 1, 6.5));
	expect(onMoveBar).not.toHaveBeenCalled();
});

// ============================================================================
// group: bars that move together
// ============================================================================

const ghosts = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-ghost]")];
const moving = (c: HTMLElement) =>
	[...c.querySelectorAll<HTMLElement>("[data-moving]")].map((b) => b.title);

/** A press on a bar and a move, the button still down. */
async function hold(target: HTMLElement, from: Point, to: Point) {
	fire(target, "pointerdown", from);
	fire(target, "pointermove", to);
	await frames();
}

// the inner one is given first, so it is not the order that draws it over the outer one
const JOB: GanttRow[] = [
	{
		id: "a",
		bars: [
			{ from: "2026-09-03", title: "in", inset: true, group: "job", movable: false },
			{ from: "2026-09-02", to: "2026-09-04", title: "out", group: "job" },
			{ from: "2026-09-08", title: "other", group: "x" },
			{ from: "2026-09-10", title: "single" },
		],
	},
	{ id: "b", bars: [{ from: "2026-09-02", title: "elsewhere", group: "job" }] },
];
const titled = (c: HTMLElement, title: string) =>
	c.querySelector<HTMLElement>(`.stuic-gantt-bar[title="${title}"]`)!;

test("a group moves as one: a ghost each, all of it faded, one callback", async () => {
	const onMoveBar = vi.fn();
	const { container } = await chart({ rows: JOB, onMoveBar, moveAcrossRows: true });
	const out = titled(container, "out");
	await hold(out, at(container, 0, 1.2), at(container, 1, 3.2));
	// not the bar of the same name in another row
	expect(moving(container)).toEqual(["in", "out"]);
	const g = ghosts(container);
	expect(g.map((x) => [x.style.left, x.style.width])).toEqual([
		["30%", "30%"],
		["40%", "10%"], // the inset one last: over the bar it is inside of
	]);
	expect(g[1].hasAttribute("data-inset")).toBe(true);
	expect(g.every((x) => track(container, 1).contains(x))).toBe(true);

	fire(out, "pointerup", at(container, 1, 3.2));
	await frames();
	expect(moves(onMoveBar)).toEqual([["2026-09-04", "2026-09-06", 2, "a", "b"]]);
	expect(onMoveBar.mock.calls[0][0].bar).toBe(JOB[0].bars[1]);
	expect(ghosts(container)).toEqual([]);
	expect(moving(container)).toEqual([]);
});

test("a bar without a group, or with one of its own, moves alone", async () => {
	const { container } = await chart({ rows: JOB, onMoveBar: vi.fn() });
	for (const [title, column] of [
		["single", 9.5],
		["other", 7.5],
	] as const) {
		const b = titled(container, title);
		await hold(b, at(container, 0, column), at(container, 0, 5.5));
		expect(moving(container)).toEqual([title]);
		expect(ghosts(container).length).toBe(1);
		fire(b, "pointercancel", at(container, 0, 5.5));
		await frames();
	}
});

test("a group at the window's edge: the grabbed bar stays in it, the others come and go", async () => {
	const onMoveBar = vi.fn();
	const rows: GanttRow[] = [
		{
			id: "a",
			bars: [
				{ from: "2026-08-30", title: "before", group: "g" }, // not drawn
				{ from: "2026-09-03", title: "grabbed", group: "g" },
				{ from: "2026-09-04", title: "after", group: "g" },
				{ from: "not a date", title: "broken", group: "g" },
			],
		},
	];
	const { container } = await chart({ rows, onMoveBar });
	const b = titled(container, "grabbed");
	await hold(b, at(container, 0, 2.5), at(container, 0, 4.5)); // +2: Sep 1, 5, 6
	expect(ghosts(container).map((x) => x.style.left)).toEqual(["0%", "40%", "50%"]);
	const far = { ...at(container, 0, 9.9) };
	far.x += 300;
	fire(b, "pointermove", far); // +7: Sep 6 and 10, and the 11th is out
	await frames();
	expect(ghosts(container).map((x) => x.style.left)).toEqual(["50%", "90%"]);
	fire(b, "pointerup", far);
	expect(moves(onMoveBar)).toEqual([["2026-09-10", "2026-09-10", 7, "a", "a"]]);
});

// ============================================================================
// moving with overlap="stack"
// ============================================================================

const lane = (el: HTMLElement) => el.dataset.lane;
const top = (el: HTMLElement) => Math.round(el.getBoundingClientRect().top);

const STACKED: GanttRow[] = [
	{ id: "a", bars: [{ from: "2026-09-01", to: "2026-09-02", title: "mover" }] },
	{
		id: "b",
		bars: [
			{ from: "2026-09-01", to: "2026-09-05", title: "b0" },
			{ from: "2026-09-04", to: "2026-09-08", title: "b1" },
		],
	},
];

test("stacked: the ghost takes the first free lane, the others and the row stay as they are", async () => {
	const { container } = await chart({
		rows: STACKED,
		overlap: "stack",
		onMoveBar: vi.fn(),
		moveAcrossRows: true,
	});
	const mover = titled(container, "mover");
	const height = track(container, 1).offsetHeight;
	const to = async (row: number, column: number) => {
		fire(mover, "pointermove", at(container, row, column));
		await frames();
		const [g] = ghosts(container);
		return { lane: lane(g), top: top(g) };
	};
	const [b0, b1] = [titled(container, "b0"), titled(container, "b1")];

	fire(mover, "pointerdown", at(container, 0, 0.5));
	// Sep 2–3: the first lane is taken, the second is not
	expect(await to(1, 1.5)).toEqual({ lane: "1", top: top(b1) });
	// Sep 6–7: the other way around
	expect(await to(1, 5.5)).toEqual({ lane: "0", top: top(b0) });
	// Sep 4–5: both are, so it lies over the last one, and the row does not grow
	expect(await to(1, 3.5)).toEqual({ lane: "1", top: top(b1) });
	expect(track(container, 1).offsetHeight).toBe(height);
	expect([lane(b0), lane(b1)]).toEqual(["0", "1"]);
	// in its own row it is not in its own way
	expect(await to(0, 1.5)).toEqual({ lane: "0", top: top(mover) });
});

test("stacked: a bar dragged in its own row makes room for itself, and the rest keep theirs", async () => {
	const { container } = await chart({
		rows: [STACKED[1]],
		overlap: "stack",
		onMoveBar: vi.fn(),
	});
	const [b0, b1] = [titled(container, "b0"), titled(container, "b1")];
	await hold(b0, at(container, 0, 0.5), at(container, 0, 1.5));
	expect(lane(ghosts(container)[0])).toBe("0");
	expect(lane(b1)).toBe("1"); // would be 0 without the one being moved
	fire(b0, "pointercancel", at(container, 0, 1.5));
	await frames();

	await hold(b1, at(container, 0, 7.5), at(container, 0, 8.5));
	expect(lane(ghosts(container)[0])).toBe("1"); // Sep 5 is still shared
	fire(b1, "pointermove", at(container, 0, 9.5));
	await frames();
	expect(lane(ghosts(container)[0])).toBe("0");
});

test("stacked: a group's inset ghost stays inside its own bar", async () => {
	const rows: GanttRow[] = [
		{
			id: "a",
			bars: [
				{ from: "2026-09-01", to: "2026-09-03", title: "out", group: "job" },
				{ from: "2026-09-02", title: "in", inset: true, group: "job" },
			],
		},
		STACKED[1],
	];
	const { container } = await chart({
		rows,
		overlap: "stack",
		onMoveBar: vi.fn(),
		moveAcrossRows: true,
	});
	// all of it fits inside b0 too, so the dates alone would put the inset one there
	await hold(titled(container, "out"), at(container, 1, 0.5), at(container, 1, 0.6));
	expect(ghosts(container).map(lane)).toEqual(["1", "1"]);
});

// ============================================================================
// the strip under a row
// ============================================================================

const strip = (c: HTMLElement, row: number) =>
	c.querySelectorAll<HTMLElement>("[data-strip]")[row];
const cell = createRawSnippet(() => ({ render: () => `<span>1</span>` }));

test("the strip is not the track: a press there selects nothing, a drop there is in its row", async () => {
	const onSelectRange = vi.fn();
	const onMoveBar = vi.fn();
	const { container } = await chart({
		renderRowStrip: cell,
		onSelectRange,
		onMoveBar,
		moveAcrossRows: true,
	});
	const inStrip = (row: number, column: number) => {
		const r = strip(container, row).getBoundingClientRect();
		return { x: at(container, row, column).x, y: r.top + r.height / 2 };
	};
	const target = strip(container, 0).children[3] as HTMLElement;
	click(target, inStrip(0, 3.5));
	await drag(target, inStrip(0, 3.5), inStrip(0, 6.5));
	expect(onSelectRange).not.toHaveBeenCalled();
	expect(onMoveBar).not.toHaveBeenCalled();

	// the last row's strip, and the first one's, which has a row below it
	await drag(bar(container, 0), at(container, 0, 0.5), inStrip(1, 0.5));
	await drag(bar(container, 1), at(container, 1, 4.5), inStrip(0, 5.5));
	expect(moves(onMoveBar)).toEqual([
		["2026-09-01", "2026-09-02", 0, "a", "b"],
		["2026-09-06", "2026-09-07", 1, "b", "a"],
	]);
});
