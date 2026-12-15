/**
 * The Gantt's geometry: a date window in, columns and 0..1 track fractions out.
 *
 * Kept out of the component (and out of the browser) on purpose — everything
 * that could be wrong by a day is decided here, in plain functions a node test
 * can pin. The component only multiplies fractions by a width.
 *
 * Whole-day semantics throughout (`YYYY-MM-DD`, both ends inclusive), so a bar
 * never shifts by a day because the visitor is in Auckland. The day arithmetic
 * reuses `Calendar/iso-date.js`, which is DST-safe via `@marianmeres/calendar-utils`.
 */

import type { Weekday } from "@marianmeres/calendar-utils";
import {
	addDaysIso,
	addMonths,
	compareIso,
	daysBetweenIso,
	daysInMonth,
	firstOfMonth,
	formatYearMonth,
	getMonthNames,
	normalizeIsoDate,
	toIsoDate,
	weekdayColumn,
	yearMonthKey,
	yearMonthOf,
	type IsoDate,
} from "../Calendar/iso-date.js";

/** Column granularity of the time axis. */
export type GanttUnit = "day" | "week" | "month";

/** What a consumer may hand in as a date — normalized via `normalizeIsoDate`. */
export type GanttDateInput = IsoDate | Date;

/** One cell of the axis' bottom (unit) header row, and one background gridline. */
export interface GanttColumn {
	/** The column's first calendar day, `YYYY-MM-DD`. */
	date: IsoDate;
	/** Calendar days the column covers (1 / 7 / 28–31). */
	days: number;
	/** Days from the axis' first day to this column's first day. */
	offset: number;
	/** Position in `axis.columns`. */
	index: number;
	/** Primary header label (day of month, or the month name for `unit: "month"`). */
	label: string;
	/** Secondary header label (weekday for days, ISO-ish week number for weeks). */
	subLabel?: string;
	/** Index into `axis.groups` — the top header row this column sits under. */
	groupIndex: number;
	/** Saturday or Sunday (`unit: "day"` only — a week/month column is never one). */
	isWeekend: boolean;
	/** The column contains `today`. */
	isToday: boolean;
}

/** One cell of the axis' top header row — the month over its days, the year over its months. */
export interface GanttGroup {
	/** Stable key (`"2026-09"` / `"2026"`). */
	key: string;
	label: string;
	/** Columns the cell spans. */
	span: number;
	/** Index of the first column it spans. */
	from: number;
}

export interface GanttAxis {
	unit: GanttUnit;
	/** The window as asked for. */
	from: IsoDate;
	to: IsoDate;
	/**
	 * The window as drawn. For `week`/`month` it is snapped outwards to whole
	 * units — a half-drawn week column would put its label on a lie.
	 */
	start: IsoDate;
	end: IsoDate;
	columns: GanttColumn[];
	groups: GanttGroup[];
	/** Calendar days from `start` to `end`, inclusive. */
	totalDays: number;
}

/** A range's position on the track, as 0..1 fractions of the axis' full width. */
export interface GanttPlacement {
	/** Left edge, 0..1. */
	start: number;
	/** Right edge, 0..1 (always `> start`). */
	end: number;
	/** The range begins before the axis — the component squares off that end. */
	clippedStart: boolean;
	clippedEnd: boolean;
	/** Inclusive day count of the *visible* part. */
	days: number;
}

export interface GanttAxisOptions {
	unit?: GanttUnit;
	/** First day of a week for `unit: "week"` (1 = Monday … 7 = Sunday). */
	weekStartsOn?: Weekday;
	/** BCP 47 tag for the month and weekday names; `undefined` = the runtime's. */
	locale?: string;
	/** The day to flag as today, or `null` for none. */
	today?: IsoDate | null;
}

/** Cap on generated columns — a mistyped year would otherwise build 700k of them. */
export const GANTT_MAX_COLUMNS = 2000;

/** Why a window cannot be drawn — what {@link ganttAxisProblem} answers. */
export type GanttAxisProblem =
	/** An end does not parse, or its week reaches outside the years 0000–9999. */
	| { reason: "invalid-date"; which: "from" | "to" }
	/** `from` is after `to`. */
	| { reason: "backwards" }
	/** The window needs `columns` columns of this unit, more than `limit`. */
	| { reason: "too-many-columns"; columns: number; limit: number };

/** The 7 localized weekday short names, Monday first. 2024-01-01 was a Monday. */
function getWeekdayNames(locale?: string, format: "short" | "narrow" = "short") {
	const f = new Intl.DateTimeFormat(locale, { weekday: format });
	return Array.from({ length: 7 }, (_, i) =>
		// noon, so no zone can pull the formatter back into the previous day
		f.format(new Date(2024, 0, 1 + i, 12))
	);
}

/** ISO-8601 week number of `iso` (weeks start Monday; week 1 holds the first Thursday). */
export function isoWeekNumber(iso: IsoDate): number {
	// Thursday of this ISO week decides which year (and therefore which week 1) the
	// week belongs to — the standard trick, done on plain day arithmetic.
	const thursday = addDaysIso(iso, 3 - weekdayColumn(iso, 1));
	const year = Number(thursday.slice(0, 4));
	const jan4 = toIsoDate(year, 1, 4);
	const week1Monday = addDaysIso(jan4, -weekdayColumn(jan4, 1));
	return Math.floor(daysBetweenIso(week1Monday, thursday) / 7) + 1;
}

/** First day of the unit `iso` falls in. */
function unitStart(iso: IsoDate, unit: GanttUnit, weekStartsOn: Weekday): IsoDate {
	if (unit === "week") return addDaysIso(iso, -weekdayColumn(iso, weekStartsOn));
	if (unit === "month") return firstOfMonth(yearMonthOf(iso));
	return iso;
}

/** Last day of the unit `iso` falls in. */
function unitEnd(iso: IsoDate, unit: GanttUnit, weekStartsOn: Weekday): IsoDate {
	if (unit === "week") return addDaysIso(unitStart(iso, unit, weekStartsOn), 6);
	if (unit === "month") {
		const ym = yearMonthOf(iso);
		return toIsoDate(ym.year, ym.month, daysInMonth(ym.year, ym.month));
	}
	return iso;
}

/** A window that can be drawn: its ends as asked for, as snapped, and its length. */
interface GanttWindow {
	from: IsoDate;
	to: IsoDate;
	start: IsoDate;
	end: IsoDate;
	totalDays: number;
}

/**
 * The one place that decides whether a window can be drawn. `buildGanttAxis`
 * throws on the problem and `ganttAxisProblem` hands it back, so the two can
 * never disagree about a window.
 */
function resolveWindow(
	from: GanttDateInput,
	to: GanttDateInput,
	unit: GanttUnit,
	weekStartsOn: Weekday
): GanttWindow | GanttAxisProblem {
	const isoFrom = normalizeIsoDate(from);
	if (!isoFrom) return { reason: "invalid-date", which: "from" };
	const isoTo = normalizeIsoDate(to);
	if (!isoTo) return { reason: "invalid-date", which: "to" };
	// A backwards window is a caller bug, not a reason to render nothing silently.
	if (compareIso(isoFrom, isoTo) > 0) return { reason: "backwards" };

	const start = unitStart(isoFrom, unit, weekStartsOn);
	const end = unitEnd(isoTo, unit, weekStartsOn);
	// Snapping a week at either end of the calendar leaves the four-digit years,
	// which nothing downstream can parse or compare.
	if (!normalizeIsoDate(start)) return { reason: "invalid-date", which: "from" };
	if (!normalizeIsoDate(end)) return { reason: "invalid-date", which: "to" };

	const totalDays = daysBetweenIso(start, end) + 1;
	let columns = totalDays;
	if (unit === "week") columns = totalDays / 7;
	else if (unit === "month") {
		const a = yearMonthOf(start);
		const b = yearMonthOf(end);
		columns = (b.year - a.year) * 12 + (b.month - a.month) + 1;
	}
	if (columns > GANTT_MAX_COLUMNS) {
		return { reason: "too-many-columns", columns, limit: GANTT_MAX_COLUMNS };
	}
	return { from: isoFrom, to: isoTo, start, end, totalDays };
}

/**
 * Whether a `[from, to]` window can be drawn at this unit: `null` when it can,
 * else the reason. The non-throwing twin of {@link buildGanttAxis}, for deciding
 * before rendering (a window that comes from a URL or a date picker), for any
 * unit — the week and month snapping is accounted for.
 */
export function ganttAxisProblem(
	from: GanttDateInput,
	to: GanttDateInput,
	options: Pick<GanttAxisOptions, "unit" | "weekStartsOn"> = {}
): GanttAxisProblem | null {
	const w = resolveWindow(from, to, options.unit ?? "day", options.weekStartsOn ?? 1);
	return "reason" in w ? w : null;
}

/**
 * The columns and the two header rows for a `[from, to]` window (both inclusive).
 *
 * Throws on an unparseable or backwards window, and on one so wide it would exceed
 * {@link GANTT_MAX_COLUMNS} columns — at that zoom nothing is readable anyway,
 * and silently drawing 100k nodes is worse than saying so. Ask
 * {@link ganttAxisProblem} first where a throw is not an answer.
 */
export function buildGanttAxis(
	from: GanttDateInput,
	to: GanttDateInput,
	options: GanttAxisOptions = {}
): GanttAxis {
	const { unit = "day", weekStartsOn = 1, locale, today = null } = options;

	const w = resolveWindow(from, to, unit, weekStartsOn);
	if ("reason" in w) {
		const [a, b] = [normalizeIsoDate(from), normalizeIsoDate(to)];
		if (w.reason === "invalid-date") {
			const raw = w.which === "from" ? from : to;
			throw new Error(`Gantt: invalid "${w.which}" date: ${String(raw)}`);
		}
		if (w.reason === "backwards") {
			throw new Error(`Gantt: "from" (${a}) is after "to" (${b})`);
		}
		throw new Error(
			`Gantt: ${w.columns} "${unit}" columns for ${a}…${b} ` +
				`exceeds the ${w.limit} limit — narrow the window or use a coarser unit.`
		);
	}
	const { from: isoFrom, to: isoTo, start, end, totalDays } = w;

	const months = getMonthNames(locale, "short");
	const weekdays = unit === "day" ? getWeekdayNames(locale) : [];

	const columns: GanttColumn[] = [];
	const groups: GanttGroup[] = [];
	const pushColumn = (
		date: IsoDate,
		days: number,
		groupKey: string,
		label: string,
		subLabel?: string
	) => {
		const last = groups[groups.length - 1];
		if (last?.key === groupKey) last.span += 1;
		else groups.push({ key: groupKey, label: "", span: 1, from: columns.length });
		columns.push({
			date,
			days,
			offset: daysBetweenIso(start, date),
			index: columns.length,
			label,
			subLabel,
			groupIndex: groups.length - 1,
			isWeekend: unit === "day" && weekdayColumn(date, 1) >= 5,
			isToday:
				!!today && compareIso(today, date) >= 0 && daysBetweenIso(date, today) < days,
		});
	};

	if (unit === "month") {
		let ym = yearMonthOf(start);
		const endYm = yearMonthOf(end);
		while (ym.year * 12 + ym.month <= endYm.year * 12 + endYm.month) {
			pushColumn(
				firstOfMonth(ym),
				daysInMonth(ym.year, ym.month),
				`${ym.year}`,
				months[ym.month - 1]
			);
			ym = addMonths(ym, 1);
		}
		for (const g of groups) g.label = g.key;
	} else {
		const step = unit === "week" ? 7 : 1;
		for (let date = start; compareIso(date, end) <= 0; date = addDaysIso(date, step)) {
			const ym = yearMonthOf(date);
			pushColumn(
				date,
				step,
				yearMonthKey(ym),
				`${Number(date.slice(8, 10))}`,
				unit === "day" ? weekdays[weekdayColumn(date, 1)] : `W${isoWeekNumber(date)}`
			);
		}
		for (const g of groups) {
			const [y, m] = g.key.split("-").map(Number);
			g.label = formatYearMonth({ year: y, month: m }, locale, {
				month: "short",
				year: "numeric",
			});
		}
	}

	return { unit, from: isoFrom, to: isoTo, start, end, columns, groups, totalDays };
}

/**
 * Where a day offset sits on the track, 0..1.
 *
 * Columns all render at the same width but do not all cover the same number of
 * days (February against March), so this maps through the column the offset
 * falls in rather than dividing by `totalDays`. Fractional offsets are allowed
 * — `offset + 0.5` is the middle of that day.
 */
export function dayToFraction(offset: number, axis: GanttAxis): number {
	const n = axis.columns.length;
	if (!n) return 0;
	if (offset <= 0) return 0;
	if (offset >= axis.totalDays) return 1;

	// binary search for the column containing `offset`
	let lo = 0;
	let hi = n - 1;
	while (lo < hi) {
		const mid = (lo + hi + 1) >> 1;
		if (axis.columns[mid].offset <= offset) lo = mid;
		else hi = mid - 1;
	}
	const col = axis.columns[lo];
	return (lo + (offset - col.offset) / col.days) / n;
}

/**
 * Index of the column under a track position (0..1), clamped to the axis: a pointer
 * dragged past either end stays on the last column there.
 */
export function fractionToColumn(fraction: number, axis: GanttAxis): number {
	const n = axis.columns.length;
	return Math.max(0, Math.min(n - 1, Math.floor(fraction * n)));
}

/**
 * The day offset at a track position: the inverse of {@link dayToFraction}, through
 * the columns like it. Fractional, so the difference of two positions can be rounded
 * to whole days after the subtraction and not before.
 */
export function fractionToDay(fraction: number, axis: GanttAxis): number {
	const n = axis.columns.length;
	const at = Math.max(0, Math.min(n, fraction * n));
	const col = axis.columns[Math.min(n - 1, Math.floor(at))];
	return col.offset + (at - col.index) * col.days;
}

/**
 * `shift` (days) limited so that a `[from, to]` range moved by it keeps at least one
 * day on the axis. A bar dropped outside the window would be gone from the chart.
 */
export function clampShift(
	from: IsoDate,
	to: IsoDate,
	shift: number,
	axis: GanttAxis
): number {
	const min = daysBetweenIso(to, axis.start);
	const max = daysBetweenIso(from, axis.end);
	return Math.max(min, Math.min(max, shift));
}

/** A run of whole columns as dates, both ends inclusive. */
export interface GanttColumnRange {
	from: IsoDate;
	to: IsoDate;
	/** Inclusive day count. */
	days: number;
}

/**
 * The dates two columns span, themselves included, in either order. Indexes are
 * clamped, so one that outlived its axis (the window changed) is not an error.
 */
export function columnRange(a: number, b: number, axis: GanttAxis): GanttColumnRange {
	const last = axis.columns.length - 1;
	const clamp = (i: number) => Math.max(0, Math.min(last, i));
	const first = axis.columns[clamp(Math.min(a, b))];
	const end = axis.columns[clamp(Math.max(a, b))];
	const days = end.offset + end.days - first.offset;
	return { from: first.date, to: addDaysIso(first.date, days - 1), days };
}

/**
 * A `[from, to]` inclusive range as a track placement, or `null` when it misses
 * the axis entirely.
 *
 * A miss is `null` rather than a zero-width bar on purpose: a hairline pinned to
 * the window's edge reads as "starts today", which is exactly the wrong thing to
 * tell a planner.
 */
export function placeRange(
	from: GanttDateInput,
	to: GanttDateInput,
	axis: GanttAxis
): GanttPlacement | null {
	const a = normalizeIsoDate(from);
	const b = normalizeIsoDate(to);
	if (!a || !b) return null;
	const [lo, hi] = compareIso(a, b) <= 0 ? [a, b] : [b, a];
	if (compareIso(hi, axis.start) < 0 || compareIso(lo, axis.end) > 0) return null;

	const clippedStart = compareIso(lo, axis.start) < 0;
	const clippedEnd = compareIso(hi, axis.end) > 0;
	const visFrom = clippedStart ? axis.start : lo;
	const visTo = clippedEnd ? axis.end : hi;
	const startDay = daysBetweenIso(axis.start, visFrom);
	const endDay = daysBetweenIso(axis.start, visTo) + 1; // exclusive

	return {
		start: dayToFraction(startDay, axis),
		end: dayToFraction(endDay, axis),
		clippedStart,
		clippedEnd,
		days: endDay - startDay,
	};
}

/**
 * The middle of a single day as a 0..1 fraction (milestones, the today line), or
 * `null` when the day is outside the axis.
 */
export function placePoint(date: GanttDateInput, axis: GanttAxis): number | null {
	const iso = normalizeIsoDate(date);
	if (!iso) return null;
	if (compareIso(iso, axis.start) < 0 || compareIso(iso, axis.end) > 0) return null;
	return dayToFraction(daysBetweenIso(axis.start, iso) + 0.5, axis);
}

/**
 * The `[min, max]` of every date in `ranges` — what the axis defaults to when
 * the consumer gives no explicit window. `null` when nothing is datable.
 */
export function boundsOf(
	ranges: Iterable<{ from?: GanttDateInput; to?: GanttDateInput }>
): { from: IsoDate; to: IsoDate } | null {
	let min: IsoDate | null = null;
	let max: IsoDate | null = null;
	for (const r of ranges) {
		for (const v of [normalizeIsoDate(r.from), normalizeIsoDate(r.to ?? r.from)]) {
			if (!v) continue;
			if (!min || compareIso(v, min) < 0) min = v;
			if (!max || compareIso(v, max) > 0) max = v;
		}
	}
	return min && max ? { from: min, to: max } : null;
}

/** What {@link assignLanes} needs to know about a bar. */
export interface GanttLaneItem {
	/** First and last day, inclusive and in order. The real ones, not clipped to the window. */
	from: IsoDate;
	to: IsoDate;
	/** Goes on the lane of the bar it lies inside, see {@link assignLanes}. */
	inset?: boolean;
	/** A point: nothing can lie inside it. */
	milestone?: boolean;
	group?: string;
	/** Already has this lane, and keeps it. */
	lane?: number;
}

/**
 * The lane (0-based) of every item, in the order given: items that share a day get
 * different ones. The first free lane wins, handed out by start, the longer first on a
 * tie. Ends are inclusive, so an item that starts the day after another one ends can
 * follow it on the same lane.
 *
 * An `inset` item takes no lane. It goes on the one of the item around it: of its own
 * `group` if there is such, else the nearest one before it in the order given, else the
 * nearest after. (Two bookings over the same days both lie around either one's inset, so
 * the dates alone do not tell.) An item of another `group` is never the one around it.
 * With nothing around it, it gets a lane like any other.
 *
 * `limit` caps the number of lanes: an item with no free one goes on the last.
 */
export function assignLanes(
	items: readonly GanttLaneItem[],
	limit: number = Infinity
): number[] {
	const overlaps = (a: GanttLaneItem, b: GanttLaneItem) =>
		compareIso(a.from, b.to) <= 0 && compareIso(b.from, a.to) <= 0;

	const hosts = items.map((item, i) => {
		if (!item.inset) return -1;
		const around = items.flatMap((o, j) =>
			!o.inset &&
			!o.milestone &&
			compareIso(o.from, item.from) <= 0 &&
			compareIso(o.to, item.to) >= 0 &&
			(!o.group || !item.group || o.group === item.group)
				? [j]
				: []
		);
		const own = around.filter((j) => item.group && items[j].group === item.group);
		const from = own.length ? own : around;
		return from.findLast((j) => j < i) ?? from[0] ?? -1;
	});

	const lanes = items.map((item) => item.lane ?? -1);
	const taken: GanttLaneItem[][] = [];
	const take = (i: number) => (taken[lanes[i]] ??= []).push(items[i]);

	const own = items.map((_, i) => i).filter((i) => hosts[i] < 0);
	for (const i of own) if (lanes[i] >= 0) take(i);

	const waiting = own
		.filter((i) => lanes[i] < 0)
		.sort(
			(a, b) =>
				compareIso(items[a].from, items[b].from) || compareIso(items[b].to, items[a].to)
		);
	for (const i of waiting) {
		let lane = 0;
		while (taken[lane]?.some((o) => overlaps(o, items[i]))) lane++;
		lanes[i] = Math.min(lane, limit - 1);
		take(i);
	}

	// last: the one around an inset item may have been waiting itself
	return lanes.map((lane, i) => (lane < 0 ? lanes[hosts[i]] : lane));
}
