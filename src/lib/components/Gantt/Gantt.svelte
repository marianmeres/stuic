<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";
	import type { Weekday } from "@marianmeres/calendar-utils";
	import type { IsoDate } from "../Calendar/iso-date.js";
	import type { THC } from "../Thc/Thc.svelte";
	import type { TranslateFn } from "../../types.js";
	import type { IntentKey } from "../../utils/design-tokens.js";
	import type {
		GanttAxis,
		GanttAxisProblem,
		GanttColumn,
		GanttDateInput,
		GanttGroup,
		GanttPlacement,
		GanttUnit,
	} from "./gantt-geometry.js";

	/** Where a bar's own label is drawn. */
	export type GanttBarLabels = "inside" | "after" | "none";

	/** How the bars of one row that share a day are drawn. */
	export type GanttOverlap = "line" | "stack";

	/** One bar (or milestone) on a row's track. */
	export interface GanttBar {
		/** Stable key — falls back to the index, which is fine for a static list. */
		id?: string;
		/** First day, inclusive. `YYYY-MM-DD`, or a `Date` (its **local** calendar date). */
		from: GanttDateInput;
		/** Last day, **inclusive**. Omitted = a single day. */
		to?: GanttDateInput;
		/** Text on the bar (see `barLabels`) */
		label?: THC;
		/** Semantic color */
		intent?: IntentKey;
		/** `0`–`1` — a darker fill from the bar's start ("% complete") */
		progress?: number;
		/** Draw a diamond at `from` instead of a bar (`to` is ignored) */
		milestone?: boolean;
		/** Draw thinner and on top — an emphasis range inside a wider bar of the same row */
		inset?: boolean;
		/** Renders the bar as a link */
		href?: string;
		/** Native tooltip (`title`) — the cheap way to show the detail a bar has no room for */
		title?: string;
		/** Not clickable, not movable, dimmed */
		disabled?: boolean;
		/** `false` pins this one bar while `onMoveBar` makes the rest movable */
		movable?: boolean;
		/**
		 * Bars of a row with the same `group` belong together: dragging one shows all of them
		 * moving, also those that cannot be grabbed themselves (`disabled`, `movable: false`).
		 * `onMoveBar` still fires once, for the grabbed one.
		 */
		group?: string;
		/** Additional classes for this bar */
		class?: string;
		/** Anything of yours — handed back by `onSelect` */
		data?: unknown;
	}

	/** One row of the chart: a label on the left, any number of bars on its track. */
	export interface GanttRow {
		/** Stable key — falls back to the index */
		id?: string;
		/** The left column's primary line */
		label?: THC;
		/** Secondary line under the label */
		description?: THC;
		/** The row's bars — one for a classic task, several for a resource */
		bars: GanttBar[];
		/** Renders the row label as a link */
		href?: string;
		/** Anything of yours — handed back by `onSelect` */
		data?: unknown;
	}

	/** What `onSelect` (and the `renderBar` snippet) receives. */
	export interface GanttSelectDetail {
		bar: GanttBar;
		row: GanttRow;
		rowIndex: number;
		barIndex: number;
		/** The bar's track geometry, or `null` for a milestone (see `point`) */
		placement: GanttPlacement | null;
		/** A milestone's 0..1 position on the track, or `null` for a bar */
		point: number | null;
	}

	/** What `onSelectRange` receives: whole columns of one row. */
	export interface GanttSelectRangeDetail {
		/** First day, inclusive (`YYYY-MM-DD`) */
		from: IsoDate;
		/** Last day, **inclusive**. Never before `from`, whichever way the drag went */
		to: IsoDate;
		/** Inclusive day count */
		days: number;
		/** The row the press was on */
		row: GanttRow;
		rowIndex: number;
		/** What made it: a press that did not move (a tap included), or a mouse drag */
		via: "click" | "drag";
	}

	/** What `onMoveBar` receives: where the bar was, and where it was dropped. */
	export interface GanttMoveBarDetail {
		/** The bar as it is in `rows`, its dates still the old ones */
		bar: GanttBar;
		barIndex: number;
		/** The row the bar is in */
		row: GanttRow;
		rowIndex: number;
		/** The row it was dropped in. The same one, unless `moveAcrossRows` */
		toRow: GanttRow;
		toRowIndex: number;
		/** The new first day, inclusive (`YYYY-MM-DD`) */
		from: IsoDate;
		/** The new last day, **inclusive**. The length of the bar never changes */
		to: IsoDate;
		/** Days between the old dates and the new ones; negative is earlier */
		shiftDays: number;
	}

	export interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
		/** The rows, in display order (sort them yourself) */
		rows: GanttRow[];
		/**
		 * Window start, inclusive. Default: the earliest date in `rows` (`""` counts
		 * as not given). One that is given and does not parse is not replaced by the
		 * default: the chart says so (see `invalid`).
		 */
		from?: GanttDateInput;
		/** Window end, inclusive. Default: the latest date in `rows`. Same rules as `from` */
		to?: GanttDateInput;
		/** Column granularity. `week`/`month` snap the window outwards to whole units */
		unit?: GanttUnit;
		/** First day of a week for `unit="week"` (1 = Monday … 7 = Sunday) */
		weekStartsOn?: Weekday;
		/** BCP 47 tag for month/weekday names and the default `aria-label`s */
		locale?: string;
		/** The day the marker line sits on. `null` removes it. Default: today */
		today?: GanttDateInput | null;
		/**
		 * MINIMUM column width in px (the horizontal zoom). The chart always fills its
		 * parent; when the axis needs less than that, the columns share out the rest.
		 * When it needs more, the frame scrolls horizontally.
		 *
		 * `"fit"` drops the minimum: the columns always divide the available width, so
		 * the chart never scrolls horizontally however many of them there are.
		 *
		 * Default: the `--stuic-gantt-unit-width` token.
		 */
		unitWidth?: number | "fit";
		/** Show the left label column. Default: whenever any row has a label */
		labels?: boolean;
		/** Where a bar's own `label` is drawn */
		barLabels?: GanttBarLabels;
		/**
		 * Bars of one row that share a day: all on one `"line"`, the later over the earlier
		 * (default), or each on a lane of its own (`"stack"`), with the row as tall as its
		 * lanes need. An `inset` bar stays on the lane of the bar it lies inside.
		 */
		overlap?: GanttOverlap;
		/** Fires on a bar click (and Enter/Space) — also what makes bars focusable */
		onSelect?: (detail: GanttSelectDetail) => void;
		/**
		 * Fires with the dates of a click on a row's track (one column) or of a mouse drag
		 * along it (every column touched). Bars with a click of their own keep it. A finger
		 * taps a column but does not drag: that scrolls the chart.
		 */
		onSelectRange?: (detail: GanttSelectRangeDetail) => void;
		/**
		 * Makes the bars movable with the mouse, by whole days at every `unit`, and fires
		 * when one is dropped in a new place. The chart does not move it: the bar is back
		 * where it was unless the callback updates `rows`. A finger never moves a bar.
		 */
		onMoveBar?: (detail: GanttMoveBarDetail) => void;
		/**
		 * With `onMoveBar`: a bar may also be dropped in another row. `"only"`: that is all it
		 * may do, its days stay as they are (`shiftDays` is `0`), and the row's `label` shows
		 * at the pointer in place of the dates.
		 */
		moveAcrossRows?: boolean | "only";
		/** Override a unit cell's header text */
		formatColumn?: (column: GanttColumn, axis: GanttAxis) => string;
		/** Override a group cell's header text (the month over its days, the year over its months) */
		formatGroup?: (group: GanttGroup, axis: GanttAxis) => string;
		/** Override a bar's accessible name */
		formatBarAria?: (detail: GanttSelectDetail) => string;
		/** Override the whole bar body (progress, label) */
		renderBar?: Snippet<[GanttSelectDetail]>;
		/** Override the left column's cell */
		renderRowLabel?: Snippet<[{ row: GanttRow; index: number }]>;
		/**
		 * Adds a strip of cells under every row's track, one per column of the axis: the
		 * row's load, say. It is a part of the row and not of the track: a press there
		 * selects nothing, a bar dropped there is dropped in the row.
		 */
		renderRowStrip?: Snippet<[{ row: GanttRow; rowIndex: number; column: GanttColumn }]>;
		/** With `renderRowStrip`: the left column's cell beside the strip */
		renderRowStripLabel?: Snippet<[{ row: GanttRow; rowIndex: number }]>;
		/** The header's top-left cell (above the labels) */
		renderCorner?: Snippet<[{ axis: GanttAxis }]>;
		/** Shown in place of the rows when `rows` is empty (the axis still renders) */
		empty?: Snippet;
		/**
		 * Shown in place of the header and the rows when the window cannot be drawn:
		 * more than `GANTT_MAX_COLUMNS` columns, `from` after `to`, or an end that is
		 * not a date. Gets the reason (what `ganttAxisProblem` answers). Without it the
		 * frame holds a short message from `t`.
		 */
		invalid?: Snippet<[GanttAxisProblem]>;
		/** i18n translate function for that message (see `createGanttT`) */
		t?: TranslateFn;
		/** Skip all default styling */
		unstyled?: boolean;
		/** Additional CSS classes */
		class?: string;
		/** Class for the sticky header */
		classHeader?: string;
		/** Class for every row */
		classRow?: string;
		/** Class for every left-column cell */
		classRowLabel?: string;
		/** Class for every row's track */
		classTrack?: string;
		/** Class for every bar */
		classBar?: string;
		/** Bindable element reference */
		el?: HTMLElement;
	}
</script>

<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { on } from "svelte/events";
	import { twMerge } from "../../utils/tw-merge.js";
	import Thc, { isTHCNotEmpty } from "../Thc/Thc.svelte";
	import {
		formatIsoDate,
		formatIsoDateRange,
		normalizeIsoDate,
		todayIso,
		addDaysIso,
		orderedRange,
	} from "../Calendar/iso-date.js";
	import {
		assignLanes,
		boundsOf,
		buildGanttAxis,
		clampShift,
		columnRange,
		fractionToColumn,
		fractionToDay,
		ganttAxisProblem,
		placePoint,
		placeRange,
	} from "./gantt-geometry.js";
	import { isDragPress, startPointerDrag } from "./gantt-drag.js";
	import { t_default } from "./i18n.js";

	let {
		rows,
		from,
		to,
		unit = "day",
		weekStartsOn = 1,
		locale,
		today,
		unitWidth,
		labels,
		barLabels = "inside",
		overlap = "line",
		onSelect,
		onSelectRange,
		onMoveBar,
		moveAcrossRows = false,
		formatColumn,
		formatGroup,
		formatBarAria,
		renderBar,
		renderRowLabel,
		renderRowStrip,
		renderRowStripLabel,
		renderCorner,
		empty,
		invalid,
		t = t_default,
		unstyled = false,
		class: classProp,
		classHeader: classHeaderProp,
		classRow: classRowProp,
		classRowLabel: classRowLabelProp,
		classTrack: classTrackProp,
		classBar: classBarProp,
		el = $bindable(),
		...rest
	}: Props = $props();

	const cx = (base: string, extra?: string) => (unstyled ? extra : twMerge(base, extra));

	let _class = $derived(cx("stuic-gantt", classProp));
	let _classHeader = $derived(cx("stuic-gantt-head", classHeaderProp));
	let _classRow = $derived(cx("stuic-gantt-row", classRowProp));
	let _classRowLabel = $derived(cx("stuic-gantt-row-label", classRowLabelProp));
	let _classTrack = $derived(cx("stuic-gantt-track", classTrackProp));

	let _today = $derived(
		today === null ? null : (normalizeIsoDate(today ?? todayIso()) ?? null)
	);

	// An end counts as given unless it is absent or empty (an empty picker, a bare
	// `?from=`). A given end goes into the window as is: when it does not parse, the
	// chart says so instead of quietly drawing some other window.
	const given = (v: GanttDateInput | null | undefined): v is GanttDateInput =>
		v !== undefined && v !== null && v !== "";

	// The window: explicit ends win, the rows' own extent fills the rest, and with
	// neither (no rows at all) a month from today — an axis is still a useful answer.
	let _window = $derived.by((): { from: GanttDateInput; to: GanttDateInput } => {
		if (given(from) && given(to)) return { from, to };
		const bounds = boundsOf(rows.flatMap((r) => r.bars ?? []));
		const fallback = _today ?? todayIso();
		return {
			from: given(from) ? from : (bounds?.from ?? fallback),
			to: given(to) ? to : (bounds?.to ?? addDaysIso(fallback, 29)),
		};
	});

	// Asked before the axis is built: `buildGanttAxis` throws on a window it cannot
	// draw, and a throw inside a `$derived` takes the page down with the chart. A
	// window from a URL or a date picker is the user's to get wrong.
	let problem = $derived(
		ganttAxisProblem(_window.from, _window.to, { unit, weekStartsOn })
	);

	let axis = $derived(
		problem
			? null
			: buildGanttAxis(_window.from, _window.to, {
					unit,
					weekStartsOn,
					locale,
					today: _today,
				})
	);

	let todayAt = $derived(_today && axis ? placePoint(_today, axis) : null);

	function problemMessage(p: GanttAxisProblem): string {
		if (p.reason === "too-many-columns") {
			return t("invalid_too_many_columns", {
				columns: p.columns,
				limit: p.limit,
				unit,
			});
		}
		if (p.reason === "backwards") return t("invalid_backwards");
		return t("invalid_date", { which: p.which });
	}

	let showLabels = $derived(labels ?? rows.some((r) => r.label !== undefined));

	interface PlacedBar extends GanttSelectDetail {
		key: string | number;
		/** 0-based, with `overlap="stack"` only */
		lane?: number;
	}

	// Off-window (or undatable) bars are dropped rather than pinned to an edge, where a
	// hairline reads as "starts today".
	function placeBar(
		bar: GanttBar,
		barIndex: number,
		row: GanttRow,
		rowIndex: number,
		axis: GanttAxis
	): PlacedBar | null {
		const point = bar.milestone ? placePoint(bar.from, axis) : null;
		const placement = bar.milestone
			? null
			: placeRange(bar.from, bar.to ?? bar.from, axis);
		if (point === null && placement === null) return null;
		return { bar, row, rowIndex, barIndex, placement, point, key: bar.id ?? barIndex };
	}

	/**
	 * Gives every bar without a lane one, next to those that have theirs. By the bars' own
	 * dates and not by what is in view of them, so two that are cut off by the same edge of
	 * the window stay in order.
	 */
	function setLanes(bars: PlacedBar[], limit?: number) {
		const lanes = assignLanes(
			bars.map(({ bar, lane }) => {
				const [from, to] = barDates(bar)!;
				const { inset, milestone, group } = bar;
				return { from, to, inset, milestone, group, lane };
			}),
			limit
		);
		bars.forEach((d, i) => (d.lane = lanes[i]));
	}

	let placed = $derived.by(() => {
		const ax = axis;
		if (!ax) return [];
		return rows.map((row, rowIndex) => {
			const bars = (row.bars ?? [])
				.map((bar, barIndex) => placeBar(bar, barIndex, row, rowIndex, ax))
				.filter((d) => d !== null);
			let lanes: number | undefined;
			if (overlap === "stack") {
				setLanes(bars);
				lanes = Math.max(0, ...bars.map((d) => d.lane!)) + 1;
			}
			return { row, rowIndex, key: row.id ?? rowIndex, bars, lanes };
		});
	});

	// 4 decimals is sub-pixel at any realistic track width; the unary + drops the
	// trailing zeros so the style attribute stays readable ("20%", not "20.0000%").
	const pct = (n: number) => `${+(n * 100).toFixed(4)}%`;

	function columnLabel(c: GanttColumn, axis: GanttAxis) {
		return formatColumn ? formatColumn(c, axis) : c.label;
	}

	function groupLabel(g: GanttGroup, axis: GanttAxis) {
		return formatGroup ? formatGroup(g, axis) : g.label;
	}

	function barAria(d: PlacedBar): string {
		if (formatBarAria) return formatBarAria(d);
		// Only plain-string labels can become an accessible name; an html/component
		// THC is markup, and `title` is the documented way out of that.
		const name = [d.row.label, d.bar.label]
			.filter((v): v is string => typeof v === "string" && v !== "")
			.join(" – ");
		const a = normalizeIsoDate(d.bar.from);
		const b = d.bar.milestone ? a : normalizeIsoDate(d.bar.to ?? d.bar.from);
		return [name, a ? dates(a, b ?? a) : ""].filter(Boolean).join(": ");
	}

	function dates(a: IsoDate, b: IsoDate): string {
		return a === b ? formatIsoDate(a, locale) : formatIsoDateRange(a, b, locale);
	}

	function barClass(bar: GanttBar) {
		return cx("stuic-gantt-bar", twMerge(classBarProp, bar.class));
	}

	function barTag(bar: GanttBar) {
		if (bar.disabled) return "span";
		if (bar.href) return "a";
		return onSelect ? "button" : "span";
	}

	// ---- dragging --------------------------------------------------------------

	let viewportEl = $state<HTMLElement>();
	let headEl = $state<HTMLElement>();
	let cornerEl = $state<HTMLElement>();
	let bodyEl = $state<HTMLElement>();

	type Key = string | number;

	// Rows and bars by their `key`: `rows` may be replaced while the button is down
	type Drag =
		/** Column indexes: where the press was, and where the pointer is */
		| { kind: "range"; rowKey: Key; anchor: number; head: number }
		| { kind: "move"; rowKey: Key; barKey: Key; toRowKey: Key; shiftDays: number };

	let drag = $state.raw<Drag | null>(null);
	/** Where the pointer is, relative to the root: the place of the label there */
	let dragAt = $state.raw({ x: 0, y: 0, flip: false });
	let giveUpDrag: (() => void) | undefined;

	$effect(() => () => giveUpDrag?.());

	const lineOf = (key: Key) => placed.find((l) => l.key === key);

	/** The range being selected: what is drawn, and what the release reports. */
	let range = $derived.by(() => {
		if (drag?.kind !== "range" || !axis) return null;
		const line = lineOf(drag.rowKey);
		if (!line) return null;
		const { row, rowIndex } = line;
		const columns = columnRange(drag.anchor, drag.head, axis);
		return { ...columns, row, rowIndex, via: "drag" as const };
	});
	let rangePlacement = $derived(
		range && axis ? placeRange(range.from, range.to, axis) : null
	);

	/**
	 * The bar being moved: what the release reports, and what is drawn, a ghost for it and
	 * for every bar of its `group`.
	 */
	let move = $derived.by(() => {
		if (drag?.kind !== "move" || !axis) return null;
		const ax = axis;
		const { barKey, shiftDays } = drag;
		const line = lineOf(drag.rowKey);
		const toLine = lineOf(drag.toRowKey);
		const grabbed = line?.bars.find((b) => b.key === barKey);
		if (!line || !grabbed || !toLine) return null;

		const { bar, barIndex, row, rowIndex } = grabbed;
		const { row: toRow, rowIndex: toRowIndex } = toLine;
		const shifted = (b: GanttBar) =>
			barDates(b)?.map((iso) => addDaysIso(iso, shiftDays)) ?? [];
		const [from, to] = shifted(bar);
		const detail: GanttMoveBarDetail = {
			bar,
			barIndex,
			row,
			rowIndex,
			toRow,
			toRowIndex,
			from,
			to,
			shiftDays,
		};

		const moves = (b: GanttBar, i: number) =>
			i === barIndex || (!!bar.group && b.group === bar.group);
		// From `row.bars` and not from what is drawn: one of the group may be outside the
		// window now and come into it with the move (or the other way around).
		const ghosts = row.bars
			.map((b, i) => {
				if (!moves(b, i)) return null;
				const [from, to] = shifted(b);
				return placeBar({ ...b, from, to }, i, toRow, toRowIndex, ax);
			})
			.filter((d) => d !== null);

		if (toLine.lanes) {
			// The other bars of the row keep their lanes, and the row its height: one that
			// grew under the pointer would push the rows below it around.
			const all =
				toLine === line
					? [...line.bars.filter((d) => !moves(d.bar, d.barIndex)), ...ghosts].sort(
							(a, b) => a.barIndex - b.barIndex
						)
					: [...toLine.bars, ...ghosts];
			setLanes(all, toLine.lanes);
		}
		// Drawn in this order, at one z-index: the inset ones go over the bars around them
		ghosts.sort((a, b) => Number(!!a.bar.inset) - Number(!!b.bar.inset));

		const sources = line.bars.filter((d) => moves(d.bar, d.barIndex));
		return { sources, detail, ghosts };
	});

	let dragRowIndex = $derived(range?.rowIndex ?? move?.detail.toRowIndex);
	/** What it says at the pointer: what the drag changes, so the dates or only the row. */
	let dragLabel = $derived.by((): THC | undefined => {
		if (move && moveAcrossRows === "only") return move.detail.toRow.label;
		const d = range ?? move?.detail;
		return d && dates(d.from, d.to);
	});

	/** First and last day of a bar. `null` when they do not parse: it is not on the chart. */
	function barDates(bar: GanttBar): [IsoDate, IsoDate] | null {
		const a = normalizeIsoDate(bar.from);
		const b = bar.milestone ? a : normalizeIsoDate(bar.to ?? bar.from);
		return a && b ? orderedRange(a, b) : null;
	}

	const isMovable = (bar: GanttBar) =>
		!!onMoveBar && !bar.disabled && bar.movable !== false;

	/** 0..1 position of a client x on the track. */
	function trackFraction(x: number, track: HTMLElement): number {
		const r = track.getBoundingClientRect();
		return r.width ? Math.max(0, Math.min(1, (x - r.left) / r.width)) : 0;
	}

	/** What the label column and the header cover: nothing, when nothing makes them stick. */
	function stickyInsets() {
		const sticks = (el?: HTMLElement) =>
			!!el && getComputedStyle(el).position === "sticky";
		return {
			left: sticks(cornerEl) ? cornerEl!.offsetWidth : 0,
			top: sticks(headEl) ? headEl!.offsetHeight : 0,
		};
	}

	/** The row at a client y, the first or the last one for a y past them. */
	function rowKeyAt(y: number): Key | undefined {
		const els = bodyEl!.children; // [0] is the grid layer
		let i = els.length - 1;
		while (i > 1 && y < els[i].getBoundingClientRect().top) i--;
		return placed[i - 1]?.key;
	}

	function moveDragLabel(x: number, y: number) {
		// the root, and not by `el`: that one is the consumer's to write
		const r = viewportEl!.parentElement!.getBoundingClientRect();
		const next = { x: x - r.left, y: y - r.top, flip: x - r.left > r.width / 2 };
		if (next.x !== dragAt.x || next.y !== dragAt.y) dragAt = next;
	}

	// What keeps a press or a click to itself. An inert or disabled bar is not in it: it
	// is a part of the track.
	const OWN_PRESS = "a, button, input, select, textarea, [role='button'], [data-movable]";

	function isTaken(e: Event, track: HTMLElement): boolean {
		const owner = (e.target as Element | null)?.closest?.(OWN_PRESS);
		return !!owner && track.contains(owner);
	}

	/**
	 * Makes a track selectable. Listeners of its own rather than `onclick`, which Svelte
	 * delegates to the app's root: iOS Safari does not send that one from a plain element
	 * (https://www.quirksmode.org/blog/archives/2010/09/click_event_del.html).
	 */
	function selectable(rowKey: Key): Attachment<HTMLElement> {
		return (track) => {
			const columnAt = (x: number) => fractionToColumn(trackFraction(x, track), axis!);

			const offPress = on(track, "pointerdown", (e) => {
				if (!isDragPress(e) || isTaken(e, track) || !viewportEl) return;
				const anchor = columnAt(e.clientX);
				giveUpDrag = startPointerDrag(e, {
					viewport: viewportEl,
					insets: stickyInsets(),
					onDrag(x, y) {
						// the window became one that cannot be drawn
						if (!axis) return giveUpDrag?.();
						const head = columnAt(x);
						if (drag?.kind !== "range" || drag.head !== head) {
							drag = { kind: "range", rowKey, anchor, head };
						}
						moveDragLabel(x, y);
					},
					onEnd(released) {
						const detail = range;
						drag = null;
						if (released && detail) onSelectRange?.(detail);
					},
				});
			});

			// The press that did not become a drag, and every tap
			const offClick = on(track, "click", (e) => {
				const { left, right } = track.getBoundingClientRect();
				// a click made by a script has no position, so it names no column
				if (isTaken(e, track) || e.clientX < left || e.clientX > right) return;
				const line = lineOf(rowKey);
				if (!line || !axis) return;
				const column = columnAt(e.clientX);
				const { row, rowIndex } = line;
				const columns = columnRange(column, column, axis);
				onSelectRange?.({ ...columns, row, rowIndex, via: "click" });
			});

			return () => {
				offPress();
				offClick();
			};
		};
	}

	/** A press on a movable bar. Until the pointer really moves it is still a click. */
	function pressBar(e: PointerEvent, d: PlacedBar, rowKey: Key) {
		if (!isDragPress(e) || !axis || !viewportEl) return;
		const track = (e.currentTarget as HTMLElement).parentElement!;
		const barKey = d.key;
		const [from, to] = barDates(d.bar)!;
		const dayAt = (x: number) => fractionToDay(trackFraction(x, track), axis!);
		const grabbed = dayAt(e.clientX);

		giveUpDrag = startPointerDrag(e, {
			viewport: viewportEl,
			insets: stickyInsets(),
			scroll: moveAcrossRows === "only" ? "y" : moveAcrossRows ? "both" : "x",
			onDrag(x, y) {
				if (!axis) return giveUpDrag?.();
				// Whole days, not columns: a bar has dates of its own, and snapped to a
				// week or a month it would come out with another length.
				const days = Math.round(dayAt(x) - grabbed);
				const shiftDays =
					moveAcrossRows === "only" ? 0 : clampShift(from, to, days, axis);
				const toRowKey = (moveAcrossRows ? rowKeyAt(y) : undefined) ?? rowKey;
				if (
					drag?.kind !== "move" ||
					drag.shiftDays !== shiftDays ||
					drag.toRowKey !== toRowKey
				) {
					drag = { kind: "move", rowKey, barKey, toRowKey, shiftDays };
				}
				moveDragLabel(x, y);
			},
			onEnd(released) {
				const detail = move?.detail;
				drag = null;
				if (!released || !detail) return;
				// dropped where it was
				if (!detail.shiftDays && detail.toRowIndex === detail.rowIndex) return;
				onMoveBar?.(detail);
			},
		});
	}
</script>

{#snippet barBody(d: PlacedBar)}
	{#if renderBar}
		{@render renderBar(d)}
	{:else}
		{#if !d.bar.milestone && d.bar.progress !== undefined}
			<span
				class={unstyled ? undefined : "stuic-gantt-bar-progress"}
				style:width={pct(Math.min(1, Math.max(0, d.bar.progress)))}
			></span>
		{/if}
		{#if d.bar.label !== undefined && barLabels !== "none"}
			<span class={unstyled ? undefined : "stuic-gantt-bar-label"}>
				<Thc thc={d.bar.label} />
			</span>
		{/if}
	{/if}
{/snippet}

<div
	bind:this={el}
	class={_class}
	data-unit={unit}
	data-fit={unitWidth === "fit" ? "" : undefined}
	data-labels={showLabels ? "" : undefined}
	data-bar-labels={barLabels}
	data-overlap={overlap === "stack" ? "stack" : undefined}
	data-row-strip={renderRowStrip ? "" : undefined}
	data-invalid={problem?.reason}
	data-select-range={onSelectRange ? "" : undefined}
	data-dragging={range ? "range" : move ? "move" : undefined}
	style:--stuic-gantt-unit-width={typeof unitWidth === "number"
		? `${unitWidth}px`
		: undefined}
	style:--_gantt-columns={axis?.columns.length}
	{...rest}
>
	<div bind:this={viewportEl} class={unstyled ? undefined : "stuic-gantt-viewport"}>
		{#if problem}
			<div class={unstyled ? undefined : "stuic-gantt-invalid"}>
				{#if invalid}
					{@render invalid(problem)}
				{:else}
					<p class={unstyled ? undefined : "stuic-gantt-invalid-message"}>
						{problemMessage(problem)}
					</p>
				{/if}
			</div>
		{:else if axis}
			<div class={unstyled ? undefined : "stuic-gantt-inner"}>
				<div bind:this={headEl} class={_classHeader}>
					{#if showLabels}
						<div bind:this={cornerEl} class={unstyled ? undefined : "stuic-gantt-corner"}>
							{@render renderCorner?.({ axis })}
						</div>
					{/if}
					<div class={unstyled ? undefined : "stuic-gantt-axis"}>
						<div class={unstyled ? undefined : "stuic-gantt-groups"}>
							{#each axis.groups as group (group.key)}
								<div
									class={unstyled ? undefined : "stuic-gantt-group"}
									style:--_gantt-span={group.span}
									data-group={group.key}
								>
									<span>{groupLabel(group, axis)}</span>
								</div>
							{/each}
						</div>
						<div class={unstyled ? undefined : "stuic-gantt-units"}>
							{#each axis.columns as column (column.date)}
								<div
									class={unstyled ? undefined : "stuic-gantt-unit"}
									data-date={column.date}
									data-weekend={column.isWeekend ? "" : undefined}
									data-today={column.isToday ? "" : undefined}
								>
									<span class={unstyled ? undefined : "stuic-gantt-unit-label"}>
										{columnLabel(column, axis)}
									</span>
									{#if column.subLabel && !formatColumn}
										<span class={unstyled ? undefined : "stuic-gantt-unit-sub"}>
											{column.subLabel}
										</span>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				</div>

				<div bind:this={bodyEl} class={unstyled ? undefined : "stuic-gantt-body"}>
					<!-- One grid layer for the whole body: the alternative is a cell per
				     row per column, which is rows×columns nodes for the same pixels. -->
					<div class={unstyled ? undefined : "stuic-gantt-grid"} aria-hidden="true">
						{#each axis.columns as column (column.date)}
							<div
								class={unstyled ? undefined : "stuic-gantt-gridline"}
								data-weekend={column.isWeekend ? "" : undefined}
								data-today={column.isToday ? "" : undefined}
							></div>
						{/each}
						{#if todayAt !== null}
							<div
								class={unstyled ? undefined : "stuic-gantt-today"}
								style:left={pct(todayAt)}
								data-today-marker
							></div>
						{/if}
					</div>

					{#each placed as line (line.key)}
						{@const target = dragRowIndex === line.rowIndex}
						<div
							class={_classRow}
							data-row-id={line.row.id}
							data-drag-target={target ? "" : undefined}
						>
							{#if showLabels}
								<div class={_classRowLabel}>
									{#if renderRowLabel}
										{@render renderRowLabel({ row: line.row, index: line.rowIndex })}
									{:else}
										{#if line.row.label !== undefined}
											<span class={unstyled ? undefined : "stuic-gantt-row-title"}>
												{#if line.row.href}
													<a
														href={line.row.href}
														class={unstyled ? undefined : "stuic-gantt-row-link"}
													>
														<Thc thc={line.row.label} />
													</a>
												{:else}
													<Thc thc={line.row.label} />
												{/if}
											</span>
										{/if}
										{#if line.row.description !== undefined}
											<span class={unstyled ? undefined : "stuic-gantt-row-description"}>
												<Thc thc={line.row.description} />
											</span>
										{/if}
									{/if}
								</div>
							{/if}
							<div
								class={_classTrack}
								style:--_gantt-lanes={line.lanes}
								{@attach onSelectRange && selectable(line.key)}
							>
								{#each line.bars as d (d.key)}
									{@const tag = barTag(d.bar)}
									<svelte:element
										this={tag}
										class={barClass(d.bar)}
										href={tag === "a" ? d.bar.href : undefined}
										type={tag === "button" ? "button" : undefined}
										role={tag === "span" ? "img" : undefined}
										aria-label={barAria(d)}
										aria-disabled={d.bar.disabled ? "true" : undefined}
										title={d.bar.title}
										data-kind={d.bar.milestone ? "milestone" : "bar"}
										data-intent={d.bar.intent}
										data-inset={d.bar.inset ? "" : undefined}
										data-disabled={d.bar.disabled ? "" : undefined}
										data-movable={isMovable(d.bar) ? "" : undefined}
										data-lane={d.lane}
										data-moving={move?.sources.includes(d) ? "" : undefined}
										data-clipped-start={d.placement?.clippedStart ? "" : undefined}
										data-clipped-end={d.placement?.clippedEnd ? "" : undefined}
										style:--_gantt-lane={d.lane}
										style:left={pct(d.point ?? d.placement!.start)}
										style:width={d.placement
											? pct(d.placement.end - d.placement.start)
											: undefined}
										onclick={d.bar.disabled || !onSelect ? undefined : () => onSelect(d)}
										onpointerdown={isMovable(d.bar)
											? (e: PointerEvent) => pressBar(e, d, line.key)
											: undefined}
									>
										{@render barBody(d)}
									</svelte:element>
								{/each}
								{#if target && rangePlacement}
									<div
										class={unstyled ? undefined : "stuic-gantt-range"}
										style:left={pct(rangePlacement.start)}
										style:width={pct(rangePlacement.end - rangePlacement.start)}
										data-range
										aria-hidden="true"
									></div>
								{:else if target && move}
									{#each move.ghosts as ghost (ghost.key)}
										<span
											class={barClass(ghost.bar)}
											style:--_gantt-lane={ghost.lane}
											style:left={pct(ghost.point ?? ghost.placement!.start)}
											style:width={ghost.placement
												? pct(ghost.placement.end - ghost.placement.start)
												: undefined}
											data-kind={ghost.bar.milestone ? "milestone" : "bar"}
											data-intent={ghost.bar.intent}
											data-inset={ghost.bar.inset ? "" : undefined}
											data-disabled={ghost.bar.disabled ? "" : undefined}
											data-clipped-start={ghost.placement?.clippedStart ? "" : undefined}
											data-clipped-end={ghost.placement?.clippedEnd ? "" : undefined}
											data-lane={ghost.lane}
											data-ghost
											aria-hidden="true"
										>
											{@render barBody(ghost)}
										</span>
									{/each}
								{/if}
							</div>
							{#if renderRowStrip}
								{#if showLabels}
									<!-- also with nothing in it: it covers the cells that scroll under it -->
									<div class={unstyled ? undefined : "stuic-gantt-strip-label"}>
										{@render renderRowStripLabel?.({
											row: line.row,
											rowIndex: line.rowIndex,
										})}
									</div>
								{/if}
								<div class={unstyled ? undefined : "stuic-gantt-strip"} data-strip>
									{#each axis.columns as column (column.date)}
										<div
											class={unstyled ? undefined : "stuic-gantt-strip-cell"}
											data-date={column.date}
											data-weekend={column.isWeekend ? "" : undefined}
											data-today={column.isToday ? "" : undefined}
										>
											{@render renderRowStrip({
												row: line.row,
												rowIndex: line.rowIndex,
												column,
											})}
										</div>
									{/each}
								</div>
							{/if}
						</div>
					{:else}
						{#if empty}
							<div class={unstyled ? undefined : "stuic-gantt-empty"}>
								{@render empty()}
							</div>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
	</div>
	{#if dragLabel && isTHCNotEmpty(dragLabel)}
		<!-- Outside the viewport: inside, the one under the last row would make it scroll -->
		<div
			class={unstyled ? undefined : "stuic-gantt-drag-label"}
			style:left="{dragAt.x}px"
			style:top="{dragAt.y}px"
			data-flip={dragAt.flip ? "" : undefined}
			data-drag-label
			aria-hidden="true"
		>
			<Thc thc={dragLabel} />
		</div>
	{/if}
</div>
