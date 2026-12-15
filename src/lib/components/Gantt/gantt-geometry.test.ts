import { describe, expect, test } from "vitest";
import {
	assignLanes,
	boundsOf,
	buildGanttAxis,
	clampShift,
	columnRange,
	dayToFraction,
	fractionToColumn,
	fractionToDay,
	ganttAxisProblem,
	isoWeekNumber,
	placePoint,
	placeRange,
	GANTT_MAX_COLUMNS,
	type GanttLaneItem,
} from "./gantt-geometry.js";

// A fixed locale everywhere: these assert the shape of the axis, not ICU's
// spelling of "Sep" in whatever the CI box has configured.
const L = { locale: "en-US" };

describe("buildGanttAxis: day", () => {
	test("one column per day, inclusive at both ends", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-05", L);
		expect(axis.columns.length).toBe(5);
		expect(axis.totalDays).toBe(5);
		expect(axis.start).toBe("2026-09-01");
		expect(axis.end).toBe("2026-09-05");
		expect(axis.columns.map((c) => c.label)).toEqual(["1", "2", "3", "4", "5"]);
		expect(axis.columns.every((c) => c.days === 1)).toBe(true);
		expect(axis.columns.map((c) => c.offset)).toEqual([0, 1, 2, 3, 4]);
	});

	test("weekends are flagged regardless of weekStartsOn", () => {
		// 2026-09-05 is a Saturday, 2026-09-06 a Sunday.
		for (const weekStartsOn of [1, 6, 7] as const) {
			const axis = buildGanttAxis("2026-09-01", "2026-09-07", { ...L, weekStartsOn });
			expect(axis.columns.filter((c) => c.isWeekend).map((c) => c.date)).toEqual([
				"2026-09-05",
				"2026-09-06",
			]);
		}
	});

	test("months become the group row, and a group spans its own days only", () => {
		const axis = buildGanttAxis("2026-08-30", "2026-09-02", L);
		expect(axis.groups.map((g) => [g.key, g.span, g.from])).toEqual([
			["2026-08", 2, 0],
			["2026-09", 2, 2],
		]);
		expect(axis.groups.map((g) => g.label)).toEqual(["Aug 2026", "Sep 2026"]);
		expect(axis.columns.map((c) => c.groupIndex)).toEqual([0, 0, 1, 1]);
	});

	test("today is flagged on exactly one column, and only inside the window", () => {
		const inside = buildGanttAxis("2026-09-01", "2026-09-05", {
			...L,
			today: "2026-09-03",
		});
		expect(inside.columns.filter((c) => c.isToday).map((c) => c.date)).toEqual([
			"2026-09-03",
		]);
		const outside = buildGanttAxis("2026-09-01", "2026-09-05", {
			...L,
			today: "2026-10-03",
		});
		expect(outside.columns.some((c) => c.isToday)).toBe(false);
	});
});

describe("buildGanttAxis: week + month snapping", () => {
	test("week columns snap outwards to whole weeks", () => {
		// 2026-09-02 is a Wednesday; the Monday-week around it starts 2026-08-31.
		const axis = buildGanttAxis("2026-09-02", "2026-09-10", { ...L, unit: "week" });
		expect(axis.start).toBe("2026-08-31");
		expect(axis.end).toBe("2026-09-13");
		expect(axis.columns.map((c) => c.date)).toEqual(["2026-08-31", "2026-09-07"]);
		expect(axis.columns.every((c) => c.days === 7)).toBe(true);
		// the asked-for window is still reported as asked
		expect([axis.from, axis.to]).toEqual(["2026-09-02", "2026-09-10"]);
	});

	test("weekStartsOn moves the snap", () => {
		const sun = buildGanttAxis("2026-09-02", "2026-09-10", {
			...L,
			unit: "week",
			weekStartsOn: 7,
		});
		expect(sun.start).toBe("2026-08-30");
	});

	test("month columns snap to whole months and carry their real length", () => {
		const axis = buildGanttAxis("2026-01-15", "2026-03-02", { ...L, unit: "month" });
		expect(axis.start).toBe("2026-01-01");
		expect(axis.end).toBe("2026-03-31");
		expect(axis.columns.map((c) => c.days)).toEqual([31, 28, 31]);
		expect(axis.columns.map((c) => c.label)).toEqual(["Jan", "Feb", "Mar"]);
		expect(axis.groups.map((g) => [g.label, g.span])).toEqual([["2026", 3]]);
	});

	test("month columns of a leap February are 29 days", () => {
		const axis = buildGanttAxis("2024-02-01", "2024-02-29", { ...L, unit: "month" });
		expect(axis.columns[0].days).toBe(29);
	});

	test("a month axis crossing a year gets one group per year", () => {
		const axis = buildGanttAxis("2025-11-01", "2026-02-01", { ...L, unit: "month" });
		expect(axis.groups.map((g) => [g.key, g.span])).toEqual([
			["2025", 2],
			["2026", 2],
		]);
	});
});

describe("buildGanttAxis: refusals", () => {
	test("an unparseable or backwards window throws rather than drawing something", () => {
		expect(() => buildGanttAxis("nope", "2026-09-05", L)).toThrow(/invalid "from"/);
		expect(() => buildGanttAxis("2026-09-01", "nope", L)).toThrow(/invalid "to"/);
		expect(() => buildGanttAxis("2026-09-05", "2026-09-01", L)).toThrow(/is after/);
	});

	test("a window too wide for the unit throws instead of building 100k nodes", () => {
		expect(() => buildGanttAxis("2000-01-01", "2030-01-01", L)).toThrow(
			new RegExp(`${GANTT_MAX_COLUMNS} limit`)
		);
		// ...but the same window is fine one unit coarser
		expect(
			buildGanttAxis("2000-01-01", "2030-01-01", { ...L, unit: "month" }).columns.length
		).toBe(361);
	});
});

describe("ganttAxisProblem", () => {
	test("null for a window that can be drawn, at any unit", () => {
		expect(ganttAxisProblem("2026-09-01", "2026-09-05")).toBe(null);
		expect(ganttAxisProblem("2026-09-01", "2026-09-01")).toBe(null); // one day
		expect(ganttAxisProblem("2026-09-02", "2026-09-10", { unit: "week" })).toBe(null);
		expect(ganttAxisProblem(new Date(2026, 8, 1), new Date(2026, 8, 5))).toBe(null);
	});

	test("names the end that is not a date", () => {
		expect(ganttAxisProblem("nope", "2026-09-05")).toEqual({
			reason: "invalid-date",
			which: "from",
		});
		expect(ganttAxisProblem("2026-09-01", "2026-02-30")).toEqual({
			reason: "invalid-date",
			which: "to",
		});
		expect(ganttAxisProblem("", "")).toEqual({ reason: "invalid-date", which: "from" });
	});

	test("a backwards window", () => {
		expect(ganttAxisProblem("2027-01-10", "2027-01-01")).toEqual({ reason: "backwards" });
	});

	test("too many columns: the count is the unit's own, after snapping", () => {
		// ten years of days, both ends counted
		expect(ganttAxisProblem("2020-01-01", "2030-01-01")).toEqual({
			reason: "too-many-columns",
			columns: 3654,
			limit: GANTT_MAX_COLUMNS,
		});
		// the same window is 523 whole weeks, and 121 months
		expect(ganttAxisProblem("2020-01-01", "2030-01-01", { unit: "week" })).toBe(null);
		expect(ganttAxisProblem("2020-01-01", "2030-01-01", { unit: "month" })).toBe(null);
		// weeks are counted whole. 2000-01-01 is a Saturday, so the window starts
		// with the week of Monday 1999-12-27, and the 2000th week ends on a Sunday
		expect(ganttAxisProblem("2000-01-01", "2038-04-25", { unit: "week" })).toBe(null);
		expect(ganttAxisProblem("2000-01-01", "2038-04-26", { unit: "week" })).toEqual({
			reason: "too-many-columns",
			columns: GANTT_MAX_COLUMNS + 1,
			limit: GANTT_MAX_COLUMNS,
		});
	});

	test("the limit itself can be drawn, one column more cannot", () => {
		// 2000 months from January 2000 end with August 2166
		const fits = ["2000-01-15", "2166-08-01"] as const;
		expect(ganttAxisProblem(...fits, { unit: "month" })).toBe(null);
		expect(buildGanttAxis(...fits, { ...L, unit: "month" }).columns.length).toBe(
			GANTT_MAX_COLUMNS
		);
		expect(ganttAxisProblem("2000-01-15", "2166-09-01", { unit: "month" })).toEqual({
			reason: "too-many-columns",
			columns: GANTT_MAX_COLUMNS + 1,
			limit: GANTT_MAX_COLUMNS,
		});
	});

	test("a week snapped past either end of the calendar is an invalid date, not a throw", () => {
		// 0000-01-01 is a Saturday: its Monday is in the year before
		expect(ganttAxisProblem("0000-01-01", "0000-01-05", { unit: "week" })).toEqual({
			reason: "invalid-date",
			which: "from",
		});
		// 9999-12-31 is a Friday: its Sunday is in the year after
		expect(ganttAxisProblem("9999-12-27", "9999-12-31", { unit: "week" })).toEqual({
			reason: "invalid-date",
			which: "to",
		});
		// the same days are fine where nothing snaps
		expect(ganttAxisProblem("0000-01-01", "0000-01-05")).toBe(null);
		expect(ganttAxisProblem("9999-12-27", "9999-12-31")).toBe(null);
	});

	test("agrees with buildGanttAxis: a problem exactly where it throws", () => {
		const windows: [string, string, "day" | "week" | "month"][] = [
			["2026-09-01", "2026-09-05", "day"],
			["nope", "2026-09-05", "day"],
			["2026-09-01", "nope", "week"],
			["2026-09-05", "2026-09-01", "month"],
			["2020-01-01", "2030-01-01", "day"],
			["2020-01-01", "2030-01-01", "week"],
			["2000-01-15", "2166-08-01", "month"],
			["2000-01-15", "2166-09-01", "month"],
			["0000-01-01", "0000-01-05", "week"],
			["9999-12-27", "9999-12-31", "week"],
		];
		for (const [from, to, unit] of windows) {
			const problem = ganttAxisProblem(from, to, { unit });
			const build = () => buildGanttAxis(from, to, { ...L, unit });
			if (problem) expect(build, `${from}…${to} ${unit}`).toThrow(/^Gantt: /);
			else expect(build, `${from}…${to} ${unit}`).not.toThrow();
		}
	});

	test("buildGanttAxis keeps its messages", () => {
		expect(() => buildGanttAxis("nope", "2026-09-05", L)).toThrow(
			'Gantt: invalid "from" date: nope'
		);
		expect(() => buildGanttAxis("2027-01-10", "2027-01-01", L)).toThrow(
			'Gantt: "from" (2027-01-10) is after "to" (2027-01-01)'
		);
		expect(() => buildGanttAxis("2020-01-01", "2030-01-01", L)).toThrow(
			'Gantt: 3654 "day" columns for 2020-01-01…2030-01-01 exceeds the 2000 limit'
		);
	});
});

describe("dayToFraction", () => {
	test("day columns map linearly", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-04", L);
		expect(dayToFraction(0, axis)).toBe(0);
		expect(dayToFraction(1, axis)).toBeCloseTo(0.25);
		expect(dayToFraction(2.5, axis)).toBeCloseTo(0.625);
		expect(dayToFraction(4, axis)).toBe(1);
	});

	test("clamps outside the axis", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-04", L);
		expect(dayToFraction(-10, axis)).toBe(0);
		expect(dayToFraction(99, axis)).toBe(1);
	});

	test("month columns are equal in width but not in days", () => {
		// Jan (31) + Feb (28): the boundary sits at exactly half the track even
		// though it is 31/59 of the days — this is the whole reason the mapping
		// goes through the columns instead of dividing by totalDays.
		const axis = buildGanttAxis("2026-01-01", "2026-02-28", { ...L, unit: "month" });
		expect(axis.totalDays).toBe(59);
		expect(dayToFraction(31, axis)).toBeCloseTo(0.5);
		expect(dayToFraction(15.5, axis)).toBeCloseTo(0.25);
	});
});

describe("fractionToColumn", () => {
	const axis = buildGanttAxis("2026-09-01", "2026-09-10"); // 10 columns

	test("a position belongs to the column it is in, its left edge included", () => {
		expect(fractionToColumn(0, axis)).toBe(0);
		expect(fractionToColumn(0.05, axis)).toBe(0);
		expect(fractionToColumn(0.1, axis)).toBe(1);
		expect(fractionToColumn(0.999, axis)).toBe(9);
	});

	test("clamps past both ends, the right edge included", () => {
		expect(fractionToColumn(-0.3, axis)).toBe(0);
		expect(fractionToColumn(1, axis)).toBe(9);
		expect(fractionToColumn(1.7, axis)).toBe(9);
	});
});

describe("fractionToDay", () => {
	test("undoes dayToFraction for every day, whatever the columns hold", () => {
		for (const unit of ["day", "week", "month"] as const) {
			const axis = buildGanttAxis("2028-01-10", "2028-04-20", { unit });
			for (let day = 0; day < axis.totalDays; day++) {
				const middle = dayToFraction(day + 0.5, axis);
				expect(fractionToDay(middle, axis)).toBeCloseTo(day + 0.5, 6);
			}
		}
	});

	test("clamps to the ends of the axis", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-10");
		expect(fractionToDay(-1, axis)).toBe(0);
		expect(fractionToDay(1, axis)).toBe(10);
		expect(fractionToDay(2, axis)).toBe(10);
	});
});

describe("clampShift", () => {
	const axis = buildGanttAxis("2026-09-01", "2026-09-10");

	test("leaves a shift that keeps the range in view alone", () => {
		expect(clampShift("2026-09-03", "2026-09-05", 4, axis)).toBe(4);
		expect(clampShift("2026-09-03", "2026-09-05", -4, axis)).toBe(-4);
	});

	test("stops with one day still on the axis, at either end", () => {
		expect(clampShift("2026-09-03", "2026-09-05", 99, axis)).toBe(7); // from = 10th
		expect(clampShift("2026-09-03", "2026-09-05", -99, axis)).toBe(-4); // to = 1st
	});

	test("a range longer than the window can still move both ways", () => {
		expect(clampShift("2026-08-01", "2026-10-01", 3, axis)).toBe(3);
		expect(clampShift("2026-08-01", "2026-10-01", -3, axis)).toBe(-3);
	});
});

describe("columnRange", () => {
	test("one column is one day, and the order of the two does not matter", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-10");
		expect(columnRange(2, 2, axis)).toEqual({
			from: "2026-09-03",
			to: "2026-09-03",
			days: 1,
		});
		const there = columnRange(2, 5, axis);
		expect(there).toEqual({ from: "2026-09-03", to: "2026-09-06", days: 4 });
		expect(columnRange(5, 2, axis)).toEqual(there);
	});

	test("week and month columns are whole, past the window that was asked for", () => {
		const weeks = buildGanttAxis("2026-09-02", "2026-09-10", { unit: "week" });
		expect(columnRange(0, 0, weeks)).toEqual({
			from: "2026-08-31",
			to: "2026-09-06",
			days: 7,
		});
		const months = buildGanttAxis("2028-01-10", "2028-03-10", { unit: "month" });
		// a leap February between a 31-day month and the window's last one
		expect(columnRange(1, 2, months)).toEqual({
			from: "2028-02-01",
			to: "2028-03-31",
			days: 60,
		});
	});

	test("an index the axis does not have is clamped, not an error", () => {
		const axis = buildGanttAxis("2026-09-01", "2026-09-03");
		expect(columnRange(-4, 12, axis)).toEqual({
			from: "2026-09-01",
			to: "2026-09-03",
			days: 3,
		});
	});
});

describe("placeRange", () => {
	const axis = buildGanttAxis("2026-09-01", "2026-09-10", L); // 10 day columns

	test("an inclusive range covers whole columns", () => {
		const p = placeRange("2026-09-03", "2026-09-04", axis)!;
		expect(p.start).toBeCloseTo(0.2);
		expect(p.end).toBeCloseTo(0.4);
		expect(p.days).toBe(2);
		expect(p.clippedStart).toBe(false);
		expect(p.clippedEnd).toBe(false);
	});

	test("a single day is one column wide, not zero", () => {
		const p = placeRange("2026-09-01", "2026-09-01", axis)!;
		expect(p.start).toBe(0);
		expect(p.end).toBeCloseTo(0.1);
		expect(p.days).toBe(1);
	});

	test("overhanging ends are clipped and flagged", () => {
		const p = placeRange("2026-08-20", "2026-09-30", axis)!;
		expect([p.start, p.end]).toEqual([0, 1]);
		expect(p.clippedStart).toBe(true);
		expect(p.clippedEnd).toBe(true);
		expect(p.days).toBe(10);
	});

	test("a range that misses the window is null, never a zero-width edge bar", () => {
		expect(placeRange("2026-08-01", "2026-08-31", axis)).toBe(null);
		expect(placeRange("2026-10-01", "2026-10-31", axis)).toBe(null);
		// touching the first/last day is not a miss
		expect(placeRange("2026-08-01", "2026-09-01", axis)).not.toBe(null);
	});

	test("reversed ends are ordered, not rejected", () => {
		expect(placeRange("2026-09-04", "2026-09-03", axis)).toEqual(
			placeRange("2026-09-03", "2026-09-04", axis)
		);
	});

	test("undatable input is null", () => {
		expect(placeRange("", "2026-09-03", axis)).toBe(null);
		expect(placeRange("2026-02-30", "2026-09-03", axis)).toBe(null);
	});

	test("a Date is read as its local calendar date", () => {
		const p = placeRange(new Date(2026, 8, 3), new Date(2026, 8, 3), axis)!;
		expect(p).toEqual(placeRange("2026-09-03", "2026-09-03", axis));
	});
});

describe("placePoint", () => {
	const axis = buildGanttAxis("2026-09-01", "2026-09-10", L);

	test("lands in the middle of its day", () => {
		expect(placePoint("2026-09-01", axis)).toBeCloseTo(0.05);
		expect(placePoint("2026-09-10", axis)).toBeCloseTo(0.95);
	});

	test("outside the axis is null", () => {
		expect(placePoint("2026-08-31", axis)).toBe(null);
		expect(placePoint("2026-09-11", axis)).toBe(null);
	});
});

describe("boundsOf", () => {
	test("the min and max of every end", () => {
		expect(
			boundsOf([
				{ from: "2026-09-03", to: "2026-09-04" },
				{ from: "2026-08-20", to: "2026-08-25" },
				{ from: "2026-09-30" }, // a milestone: `to` falls back to `from`
			])
		).toEqual({ from: "2026-08-20", to: "2026-09-30" });
	});

	test("nothing datable is null", () => {
		expect(boundsOf([])).toBe(null);
		expect(boundsOf([{ from: "x" }])).toBe(null);
	});
});

describe("isoWeekNumber", () => {
	test("ISO-8601 edge cases", () => {
		expect(isoWeekNumber("2026-01-01")).toBe(1); // Thursday → week 1
		expect(isoWeekNumber("2021-01-01")).toBe(53); // Friday → last week of 2020
		expect(isoWeekNumber("2026-09-02")).toBe(36);
		expect(isoWeekNumber("2024-12-30")).toBe(1); // Monday → week 1 of 2025
	});
});

describe("assignLanes", () => {
	/** `"3-5"` = the 3rd to the 5th of September. */
	const item = (days: string, more: Partial<GanttLaneItem> = {}): GanttLaneItem => {
		const [from, to] = days.split("-").map((d) => `2026-09-${d.padStart(2, "0")}`);
		return { from, to: to ?? from, ...more };
	};
	const inset = { inset: true };

	test("items that share a day are apart, the ones that only touch are not", () => {
		expect(assignLanes([])).toEqual([]);
		expect(assignLanes([item("1-5"), item("5-8")])).toEqual([0, 1]);
		expect(assignLanes([item("1-5"), item("6-8")])).toEqual([0, 0]);
		// the first lane that is free again is used again
		expect(assignLanes([item("1-9"), item("2-3"), item("3-5"), item("4-6")])).toEqual([
			0, 1, 2, 1,
		]);
	});

	test("by start, then the longer first, whatever the order given", () => {
		expect(assignLanes([item("3-4"), item("1-5")])).toEqual([1, 0]);
		expect(assignLanes([item("1-2"), item("1-5")])).toEqual([1, 0]);
		// nothing to choose by: the order given
		expect(assignLanes([item("1-5"), item("1-5")])).toEqual([0, 1]);
	});

	test("an inset item goes with the one it lies inside", () => {
		expect(assignLanes([item("1-9"), item("2-6"), item("3-4", inset)])).toEqual([
			0, 1, 1,
		]);
		// given before it, and the same days: still inside
		expect(assignLanes([item("2-6", inset), item("1-3"), item("2-6")])).toEqual([
			1, 0, 1,
		]);
		// it takes no room there either
		expect(assignLanes([item("1-9"), item("2-6", inset), item("4-9", inset)])).toEqual([
			0, 0, 0,
		]);
	});

	test("an inset item with nothing around it is an item like any other", () => {
		expect(assignLanes([item("1-4"), item("3-6", inset)])).toEqual([0, 1]);
		expect(assignLanes([item("3-6", inset), item("3-6", inset)])).toEqual([0, 1]);
		expect(assignLanes([item("3", { milestone: true }), item("3", inset)])).toEqual([
			0, 1,
		]);
	});

	test("two items over the same days: each inset stays with its own", () => {
		// told apart by the order, the usual one being the outer item first
		expect(
			assignLanes([item("2-6"), item("3-5", inset), item("2-6"), item("3-5", inset)])
		).toEqual([0, 0, 1, 1]);
		// and by the group in any order
		const [a, b] = [{ group: "a" }, { group: "b" }];
		expect(
			assignLanes([
				item("2-6", a),
				item("2-6", b),
				item("3-5", { ...inset, ...a }),
				item("3-5", { ...inset, ...b }),
			])
		).toEqual([0, 1, 0, 1]);
		// its own also before a nearer one that has no group
		expect(
			assignLanes([item("2-6", a), item("1-9"), item("3-5", { ...inset, ...a })])
		).toEqual([1, 0, 1]);
		// sticking out of its own, it does not go to a stranger
		expect(
			assignLanes([item("1-9", b), item("2-4", a), item("3-6", { ...inset, ...a })])
		).toEqual([0, 1, 2]);
	});

	test("lanes already given are kept, and the rest fit in between", () => {
		const row = [item("1-5", { lane: 1 }), item("7-9", { lane: 0 })];
		expect(assignLanes([...row, item("2-4")])).toEqual([1, 0, 0]);
		expect(assignLanes([...row, item("4-8")])).toEqual([1, 0, 2]);
		// also next to an item that comes later
		expect(assignLanes([item("8-9", { lane: 0 }), item("1-8")])).toEqual([0, 1]);
	});

	test("with no lane free under the limit it is the last one", () => {
		const row = [item("1-9", { lane: 0 }), item("1-4", { lane: 1 })];
		expect(assignLanes([...row, item("3-6")], 2)).toEqual([0, 1, 1]);
		expect(assignLanes([...row, item("5-6")], 2)).toEqual([0, 1, 1]);
		expect(assignLanes([item("1-9", { lane: 0 }), item("3-6")], 1)).toEqual([0, 0]);
	});
});
