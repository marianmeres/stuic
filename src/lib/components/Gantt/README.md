# Gantt

Horizontal schedule chart: a shared time axis across the top, a row per task or
resource, and bars for the ranges it occupies. The classic project plan (task per
row, progress, milestones), but the same component also draws resources (people,
trucks, rooms): a row can hold any number of bars,
[stacked in lanes](#stacked-bars) where they overlap.

Everything is **whole-day and inclusive at both ends**: `from: "2026-09-01",
to: "2026-09-03"` is three days, and no timezone can shift a bar by one. Columns
can be days, weeks or months; bars are positioned through the columns, so a
February column is the same width as March while still holding fewer days.

It never changes `rows`. With a callback it reports a range picked with the mouse
([Selecting a range](#selecting-a-range)) or a bar dropped somewhere else
([Moving bars](#moving-bars)), and applying that is up to you. There is no resizing of
bars and there are no dependency arrows. For a vertical event list (activity feeds, audit logs) use `Timeline` instead.

## Props

| Prop             | Type                                   | Default    | Description                                                           |
| ---------------- | -------------------------------------- | ---------- | --------------------------------------------------------------------- |
| `rows`           | `GanttRow[]`                           | required   | The rows, in display order (sort them yourself)                       |
| `from`           | `string \| Date`                       | -          | Window start, inclusive. Default: the earliest date in `rows`         |
| `to`             | `string \| Date`                       | -          | Window end, inclusive. Default: the latest date in `rows`             |
| `unit`           | `"day" \| "week" \| "month"`           | `"day"`    | Column granularity; `week`/`month` snap the window out to whole units |
| `weekStartsOn`   | `1`–`7`                                | `1`        | First day of a week for `unit="week"` (1 = Monday … 7 = Sunday)       |
| `locale`         | `string`                               | -          | BCP 47 tag for month/weekday names and the default `aria-label`s      |
| `today`          | `string \| Date \| null`               | today      | The day the marker line sits on; `null` removes it                    |
| `unitWidth`      | `number \| "fit"`                      | token      | **Minimum** column width in px (the zoom); `"fit"` drops the minimum  |
| `labels`         | `boolean`                              | auto       | Show the left label column; defaults to on when any row has a `label` |
| `barLabels`      | `"inside" \| "after" \| "none"`        | `"inside"` | Where a bar's own `label` is drawn                                    |
| `overlap`        | `"line" \| "stack"`                    | `"line"`   | Bars that share a day: one line, or [stacked](#stacked-bars)          |
| `onSelect`       | `(detail: GanttSelectDetail) => void`  | -          | Bar click / Enter / Space — also what makes bars focusable buttons    |
| `onSelectRange`  | `(d: GanttSelectRangeDetail) => void`  | -          | Click or mouse drag on a track — see [below](#selecting-a-range)      |
| `onMoveBar`      | `(detail: GanttMoveBarDetail) => void` | -          | A bar was dropped in a new place — see [Moving bars](#moving-bars)    |
| `moveAcrossRows` | `boolean \| "only"`                    | `false`    | With `onMoveBar`: into other rows too, or `"only"` those              |
| `formatColumn`   | `(column, axis) => string`             | -          | Override a unit cell's header text                                    |
| `formatGroup`    | `(group, axis) => string`              | -          | Override a group cell's header text                                   |
| `formatBarAria`  | `(detail) => string`                   | -          | Override a bar's accessible name                                      |
| `t`              | `TranslateFn`                          | English    | The text shown when the window cannot be drawn — see [i18n](#i18n)    |
| `unstyled`       | `boolean`                              | `false`    | Skip all default styling (the `data-*` contract stays)                |
| `class`          | `string`                               | -          | Additional CSS classes (merged via twMerge)                           |
| `classHeader`    | `string`                               | -          | Class for the sticky header                                           |
| `classRow`       | `string`                               | -          | Class for every row                                                   |
| `classRowLabel`  | `string`                               | -          | Class for every left-column cell                                      |
| `classTrack`     | `string`                               | -          | Class for every row's track                                           |
| `classBar`       | `string`                               | -          | Class for every bar                                                   |
| `el`             | `HTMLElement`                          | -          | Element reference (bindable)                                          |

Any other attribute (`aria-label`, `style`, `data-*`, …) is passed to the root `<div>`.

`from` / `to` left out (or `""`, as an empty picker or a bare `?from=` gives) fall back
to the rows' own extent. An end that is given but is not a date is not replaced by that
default: the chart says the window is invalid, see
[A window that cannot be drawn](#a-window-that-cannot-be-drawn).

### `GanttRow`

| Field         | Type         | Description                                               |
| ------------- | ------------ | --------------------------------------------------------- |
| `bars`        | `GanttBar[]` | The row's ranges — one for a task, several for a resource |
| `id`          | `string`     | Stable key (falls back to the index)                      |
| `label`       | `THC`        | The left column's primary line                            |
| `description` | `THC`        | Secondary line under the label                            |
| `href`        | `string`     | Renders the row label as a link                           |
| `data`        | `unknown`    | Anything of yours — handed back by `onSelect`             |

### `GanttBar`

| Field       | Type             | Description                                                                  |
| ----------- | ---------------- | ---------------------------------------------------------------------------- |
| `from`      | `string \| Date` | First day, inclusive. `YYYY-MM-DD`, or a `Date` (its **local** date)         |
| `to`        | `string \| Date` | Last day, **inclusive**. Omitted = a single day                              |
| `label`     | `THC`            | Text on the bar (see `barLabels`)                                            |
| `intent`    | `IntentKey`      | `"primary" \| "accent" \| "success" \| "warning" \| "destructive" \| "info"` |
| `progress`  | `number`         | `0`–`1` — a darker fill from the bar's start ("% complete"); clamped         |
| `milestone` | `boolean`        | Draw a diamond at `from` instead of a bar (`to` is ignored)                  |
| `inset`     | `boolean`        | Draw thinner and on top — an emphasis range inside a wider bar of the row    |
| `href`      | `string`         | Renders the bar as a link                                                    |
| `title`     | `string`         | Native tooltip — the cheap way to show what a bar has no room for            |
| `disabled`  | `boolean`        | Not clickable, not movable, dimmed                                           |
| `movable`   | `boolean`        | `false` pins this bar while `onMoveBar` makes the rest movable               |
| `group`     | `string`         | Bars of the row with the same `group` are dragged together                   |
| `id`        | `string`         | Stable key (falls back to the index)                                         |
| `class`     | `string`         | Additional classes for this bar                                              |
| `data`      | `unknown`        | Anything of yours — handed back by `onSelect`                                |

A bar that falls entirely outside the window is **dropped**, not pinned to the
edge — a hairline at the window's edge reads as "starts today", which is exactly
the wrong thing to tell a planner. A bar that only overhangs is clipped and
flagged with `data-clipped-start` / `data-clipped-end` (squared-off corners).

## Snippet Props

| Snippet               | Argument                    | Description                                                             |
| --------------------- | --------------------------- | ----------------------------------------------------------------------- |
| `renderBar`           | `GanttSelectDetail`         | Override the whole bar body (progress, label)                           |
| `renderRowLabel`      | `{ row, index }`            | Override the left column's cell                                         |
| `renderRowStrip`      | `{ row, rowIndex, column }` | [A strip](#a-strip-under-the-row) under the row, a cell per column      |
| `renderRowStripLabel` | `{ row, rowIndex }`         | The left column's cell beside that strip                                |
| `renderCorner`        | `{ axis }`                  | The header's top-left cell, above the labels                            |
| `empty`               | –                           | Shown instead of the rows when `rows` is empty (the axis still renders) |
| `invalid`             | `GanttAxisProblem`          | Shown instead of the header and rows when the window cannot be drawn    |

`GanttSelectDetail` is `{ bar, row, rowIndex, barIndex, placement, point }` —
`placement` is `{ start, end, clippedStart, clippedEnd, days }` in 0..1 track
fractions for a bar, and `point` is the 0..1 position of a milestone. Exactly one
of the two is set.

## Usage

### A project plan

```svelte
<script lang="ts">
	import { Gantt, type GanttRow } from "@marianmeres/stuic";

	const rows: GanttRow[] = [
		{
			label: "Design",
			description: "2 people",
			bars: [
				{
					from: "2026-09-07",
					to: "2026-09-18",
					label: "Wireframes",
					intent: "primary",
					progress: 0.65,
				},
			],
		},
		{
			label: "Build",
			bars: [
				{
					from: "2026-09-15",
					to: "2026-10-09",
					label: "Implementation",
					intent: "primary",
				},
			],
		},
		{
			label: "Launch",
			bars: [
				{ from: "2026-10-15", milestone: true, label: "Go live", intent: "success" },
			],
		},
	];
</script>

<Gantt {rows} onSelect={(d) => console.log(d.row.label, d.bar.from)} />
```

### Resources (several bars per row)

`inset` draws a thinner bar on top of a wider one — the wide bar is the whole
occupancy, the thin one the part that matters.

```svelte
<Gantt
	rows={[
		{
			label: "Truck #1",
			bars: [
				{
					from: "2026-09-02",
					to: "2026-09-06",
					intent: "primary",
					title: "Job A — out to return",
				},
				{
					from: "2026-09-03",
					to: "2026-09-05",
					intent: "success",
					inset: true,
					title: "Job A — event days",
				},
			],
		},
	]}
	from="2026-09-01"
	to="2026-09-14"
/>
```

### Stacked bars

By default all bars of a row are on one line, so of two bookings over the same days the
later one covers the earlier. `overlap="stack"` puts bars that share a day on lanes of
their own and makes the row as tall as its lanes need.

```svelte
<Gantt {rows} overlap="stack" />
```

- The first free lane wins, in order of the start (the longer bar first on a tie). Two bars
  that only touch, one to the 10th and the next from the 11th, share a lane.
- An `inset` bar takes no lane, it stays on the one of the bar it lies inside. When two bars
  over the same days both lie around it, the one with the same `group` wins, else the
  nearest one before it in `bars`. With no bar around it, it gets a lane like any other.
- A milestone is a bar of one day here. Add `inset` to keep one on the bar that it marks.
- Lanes go by the bars' real dates, also where the window cuts them off. A bar outside the
  window takes none, so the lanes close up when it leaves.
- A row with a single lane stays at the minimum height. The left column's label moves to
  the top, level with the first lane.
- Every bar has its lane in `data-lane` (`"0"`, `"1"`, …).

### A strip under the row

`renderRowStrip` adds one cell per column of the axis under every row's track: how full the
day is, a price, a temperature. What it says is yours, the chart has no idea of capacity.

```svelte
<Gantt {rows} overlap="stack">
	{#snippet renderRowStrip({ row, column })}
		{@const booked = bookedOn(row, column.date)}
		{#if booked}
			<span class:over={booked > capacityOf(row)}>
				{booked}<span class="sr-only">{" "}booked on {column.date}</span>
			</span>
		{/if}
	{/snippet}
	{#snippet renderRowStripLabel({ row })}of {capacityOf(row)}{/snippet}
</Gantt>
```

- `column` is a `GanttColumn`: `date` is its first day and `days` how many it covers, so with
  `unit="week"` or `"month"` a cell stands for all of them.
- The strip is a part of its row (one hover, and a bar dropped on it lands in the row) but
  not of its track: a press there selects nothing.
- A cell centers what is in it. For a color over all of it, fill it with an absolutely
  positioned element (`class="absolute inset-0"`).
- `renderRowStripLabel` needs the left column, and does not turn it on (see `labels`).
- It is rows × columns cells, unlike the rest of the chart, which draws its grid once. Keep
  that in mind for a year of days and a hundred rows.

### Selecting a range

With `onSelectRange` the rows' tracks take clicks and mouse drags, and the callback gets
the dates: a click gives the column that was clicked, a drag every column it touched.

```svelte
<Gantt {rows} onSelectRange={({ from, to, row }) => openBookingForm(row.id, from, to)} />
```

`GanttSelectRangeDetail` is `{ from, to, days, row, rowIndex, via }`. `from` and `to` are
`YYYY-MM-DD`, inclusive and always in order, whichever way the drag went. `via` is
`"click"` (a tap included) or `"drag"`: a drag inside one column has the same dates as a
click there. Where the callback opens a form, `if (via === "click") return` keeps a click
that just missed a bar from opening one, but then a finger has no way in.

- The range belongs to the row where the drag **started**, however far up or down the
  pointer strays.
- It is made of whole columns: with `unit="month"` a click gives the whole month, also
  where that reaches past the `from` / `to` that were asked for.
- A bar with a use of its own (`onSelect`, `href`, or movable) keeps the press. Any other
  bar, a `disabled` one included, is a part of the track. A drag may run across bars:
  whether the range is free is for the callback to decide.
- The dates show at the pointer during a drag, Esc cancels it, and the chart scrolls when
  the pointer is held at its left or right edge.
- Nothing stays selected afterwards. To keep the range in view (behind a dialog, say), add
  a bar for it to `rows`.

It is a shortcut, not the only way in: a finger can tap a column, but dragging one scrolls
the chart, and there is no keyboard equivalent. Keep a regular "New booking" button next
to the chart.

### Moving bars

`onMoveBar` makes the bars (milestones too) movable with the mouse. **The chart does not
move anything itself**: it shows where the bar would go, calls you on the drop, and draws
what is in `rows`. Update them and the bar is in its new place; leave them and it is back
where it was.

```svelte
<script lang="ts">
	let rows = $state.raw<GanttRow[]>(/* … */);

	function onMoveBar({ bar, rowIndex, from, to }: GanttMoveBarDetail) {
		rows = rows.map((row, i) =>
			i !== rowIndex
				? row
				: { ...row, bars: row.bars.map((b) => (b === bar ? { ...b, from, to } : b)) }
		);
	}
</script>

<Gantt {rows} {onMoveBar} />
```

When the new dates have to be saved first, still update `rows` right away and put them back
if saving fails. Otherwise the bar jumps back for as long as the request takes.

`GanttMoveBarDetail` is `{ bar, barIndex, row, rowIndex, toRow, toRowIndex, from, to, shiftDays }`:
the bar and the row as they are in `rows`, the row it was dropped in, its new dates
(`YYYY-MM-DD`, inclusive) and by how many days they moved (negative is earlier).

- A bar moves by whole **days** at every `unit`, and keeps its length. The new dates show at
  the pointer, since a month column does not tell its days apart.
- It stays in its row. `moveAcrossRows` lets it go to another one, which is right for
  resources (a job goes to another truck) and wrong for a plan whose rows are the tasks.
- `moveAcrossRows="only"` is for a chart that settles who does the job and not when: the bar
  goes to another row and keeps its days. `shiftDays` is `0`, `from` and `to` are the bar's
  own, and the chart scrolls up and down but not sideways. The pointer carries
  the `label` of the row in place of the dates, or nothing if the row has none.
- `onSelect` and `href` work as before: they get the clicks, a drag is not one. Dropping a
  bar where it was reports nothing, and Esc cancels.
- `disabled` bars do not move, and `movable: false` pins a single one.
- One day of the bar always stays in the window, so it cannot be dropped out of sight.
- Bars of a row that belong together (an `inset` one and the bar around it) get the same
  `group`. They are drawn moving together, whichever is grabbed, the ones that cannot be
  grabbed themselves (`disabled`, `movable: false`) included. **The callback still comes
  once**, for the grabbed bar: shift the others by `shiftDays` in it.
- With `overlap="stack"` the bar being dragged is drawn on the first lane that is free on
  those days in the row it is over. The other bars keep their lanes and the row its height
  until the drop, so with no lane free it lies over the last one.
- `renderBar` also draws the bars being dragged. It gets the new dates and the target row.

As with ranges, this is for the mouse only: a finger scrolls the chart, so it cannot move a
bar by accident, and there is no keyboard equivalent. Give people a form with the dates,
opened from `onSelect` for example.

### Zoom, scales and fitting

```svelte
<!-- a bindable zoom -->
<input type="range" min="12" max="80" bind:value={unitWidth} />
<Gantt {rows} {unitWidth} />

<!-- coarser scales; the window snaps out to whole weeks / months -->
<Gantt {rows} unit="week" weekStartsOn={7} />
<Gantt {rows} unit="month" unitWidth={90} barLabels="none" />

<!-- no horizontal scroll: the columns divide the available width -->
<Gantt {rows} unitWidth="fit" barLabels="after" />
```

The chart always fills its parent. `unitWidth` is a **minimum**: when the axis
needs less width than the frame has, the columns share out what is left — so there
is never a dead gutter to the right of the last column — and when it needs more,
the frame scrolls horizontally. `unitWidth="fit"` drops the minimum entirely: the
columns always divide the available width, so the chart never scrolls sideways.

Bar labels that sit past their bar (`barLabels="after"`, and every milestone
label) are clipped at the chart's right edge rather than extending the scroll
area — a label is never worth a scrollbar on a chart that otherwise fits.

### Sticky header

The header is already `position: sticky`; give the chart a height and it sticks
while the rows scroll under it. The left label column is sticky horizontally at
all times.

```svelte
<Gantt {rows} style="--stuic-gantt-max-height: 20rem;" />
```

### Empty

```svelte
<Gantt rows={[]} from="2026-09-01" to="2026-09-21">
	{#snippet empty()}
		<EmptyState title="Nothing planned" description="Widen the window." />
	{/snippet}
</Gantt>
```

### A window that cannot be drawn

Three windows have no chart: one that needs more than `GANTT_MAX_COLUMNS` (2000)
columns at the current `unit`, one whose `from` is after its `to`, and one with an end
that is not a date. When the window comes from a date picker or from the address bar,
all three are a user's to produce. The component does not throw on them: it keeps its
frame and shows a short message in place of the header and the rows, and sets
`data-invalid` on the root to the reason.

The `invalid` snippet replaces that message. It gets the reason:

```svelte
<Gantt {rows} {from} {to}>
	{#snippet invalid(problem)}
		{#if problem.reason === "too-many-columns"}
			<EmptyState
				title="Pick a shorter period"
				description="{problem.columns} days is more than the {problem.limit} that fit."
			/>
		{:else}
			<!-- "backwards" | "invalid-date" (problem.which: "from" | "to") -->
			<EmptyState title="That period is not valid" />
		{/if}
	{/snippet}
</Gantt>
```

To decide before rendering (to disable a button, or to pick a coarser unit), ask
`ganttAxisProblem`. It answers `null` for a window that can be drawn, and counts the
columns after the week / month snapping, so it is right for every unit:

```ts
import { ganttAxisProblem } from "@marianmeres/stuic";

ganttAxisProblem("2020-01-01", "2030-01-01");
// → { reason: "too-many-columns", columns: 3654, limit: 2000 }
ganttAxisProblem("2020-01-01", "2030-01-01", { unit: "week" }); // → null (523 weeks)
ganttAxisProblem("2027-01-10", "2027-01-01"); // → { reason: "backwards" }
ganttAxisProblem("2026-09-01", "soon"); // → { reason: "invalid-date", which: "to" }
```

To keep such a window from being picked in the first place, give the picker the same
ceiling: `<FieldDateRange maxDays={GANTT_MAX_COLUMNS} />` for a day chart.

## Geometry helpers

The date → track math is a separate, browser-free module, exported for building
your own axis-aligned overlays (a "capacity" strip, a legend, a print layout):

```ts
import { buildGanttAxis, placeRange, placePoint } from "@marianmeres/stuic";

const axis = buildGanttAxis("2026-09-01", "2026-09-30", { unit: "day" });
placeRange("2026-09-03", "2026-09-04", axis);
// → { start: 0.0666…, end: 0.1333…, clippedStart: false, clippedEnd: false, days: 2 }
placePoint("2026-09-15", axis); // → 0.4833… (the middle of that day)
```

`buildGanttAxis` **throws** on an unparseable or backwards window, and on one
that would need more than `GANTT_MAX_COLUMNS` (2000) columns — at that zoom
nothing is readable, and quietly building 100k nodes is worse than saying so.
`ganttAxisProblem(from, to, { unit, weekStartsOn })` is its non-throwing twin: the
same check, answered as `null` or the reason. The two never disagree about a window.

## i18n

The only text the chart writes itself is the message for a window it cannot draw.
It goes through `t`; English is built in, Slovak ships bundled and opt-in. Placeholders
are single-brace.

```svelte
<script>
	import { Gantt, createGanttT, GANTT_MESSAGES_SK } from "@marianmeres/stuic";
	const t = createGanttT(GANTT_MESSAGES_SK);
	// or partial: reword one text, keep English elsewhere
	const t2 = createGanttT({
		invalid_too_many_columns: "At most {limit} days at once. Pick a shorter period.",
	});
</script>

<Gantt {rows} {from} {to} locale="sk" {t} />
```

| Key                        | English                                                | Values                           |
| -------------------------- | ------------------------------------------------------ | -------------------------------- |
| `invalid_too_many_columns` | This period is too long to show. Choose a shorter one. | `{columns}`, `{limit}`, `{unit}` |
| `invalid_backwards`        | This period ends before it starts.                     | -                                |
| `invalid_date`             | This period has a date that could not be read.         | `{which}` (`from` / `to`)        |

The built-in texts use none of the values; they are there for a catalog of your own.

## Accessibility

- A bar with `onSelect` renders as a `<button>` (focusable, Enter/Space), with
  `href` as an `<a>`, and otherwise as a `<span role="img">`.
- Every bar gets an `aria-label` built from the row and bar labels plus the
  localized date range — only plain-string labels can contribute, so give
  html/component labels a `title` or use `formatBarAria`.
- The gridlines, weekend shading and the today line are `aria-hidden`.
- The cells of a row strip are plain elements, read out one after another with nothing to
  say which day they are for. Put that in the cell, see
  [A strip under the row](#a-strip-under-the-row).
- `onSelectRange` and `onMoveBar` are for pointers only. Offer the same thing as a button or
  a form, see [Selecting a range](#selecting-a-range) and [Moving bars](#moving-bars).

## CSS Variables

| Variable                              | Default                          | Description                       |
| ------------------------------------- | -------------------------------- | --------------------------------- |
| `--stuic-gantt-unit-width`            | `2.5rem`                         | One column (the horizontal zoom)  |
| `--stuic-gantt-label-width`           | `12rem`                          | The sticky left column            |
| `--stuic-gantt-row-height`            | `2.5rem`                         | Minimum row height                |
| `--stuic-gantt-max-height`            | `none`                           | Set it to get a sticky header     |
| `--stuic-gantt-bg`                    | `--stuic-color-background`       | Frame background                  |
| `--stuic-gantt-border-color`          | `--stuic-color-border`           | Frame, row and column borders     |
| `--stuic-gantt-font-size`             | `--text-base`                    | Base size                         |
| `--stuic-gantt-header-bg`             | `--stuic-color-surface`          | Both header tiers                 |
| `--stuic-gantt-header-text`           | `--stuic-color-foreground`       | Header text                       |
| `--stuic-gantt-header-font-size`      | `--text-xs`                      | Header text size                  |
| `--stuic-gantt-header-padding`        | `0.25rem 0.375rem`               | Header cell padding               |
| `--stuic-gantt-header-sub-text`       | `--stuic-color-muted-foreground` | Weekday / week-number line        |
| `--stuic-gantt-grid-line-color`       | `--stuic-color-border`           | Column separators                 |
| `--stuic-gantt-weekend-bg`            | `--stuic-color-muted`            | Saturday/Sunday shading           |
| `--stuic-gantt-header-weekend-bg`     | `--stuic-gantt-weekend-bg`       | Saturday/Sunday in the header     |
| `--stuic-gantt-today-color`           | not declared (see below)         | Today line and header flag        |
| `--stuic-gantt-today-width`           | `2px`                            | Today line thickness              |
| `--stuic-gantt-row-bg-hover`          | translucent muted                | Row hover (keeps shading visible) |
| `--stuic-gantt-label-bg`              | `--stuic-gantt-header-bg`        | Left column (must stay opaque)    |
| `--stuic-gantt-label-padding`         | `0.375rem 0.75rem`               | Left column padding               |
| `--stuic-gantt-label-font-size`       | `--text-base`                    | Row title size                    |
| `--stuic-gantt-label-text`            | `--stuic-color-foreground`       | Row title color                   |
| `--stuic-gantt-description-font-size` | `--text-xs`                      | Row description size              |
| `--stuic-gantt-description-text`      | `--stuic-color-muted-foreground` | Row description color             |
| `--stuic-gantt-bar-height`            | `1.25rem`                        | Bar height                        |
| `--stuic-gantt-bar-height-inset`      | `0.625rem`                       | `inset` bar height                |
| `--stuic-gantt-bar-bg`                | `--stuic-color-muted-foreground` | Bar fill (per-intent overrides)   |
| `--stuic-gantt-bar-text`              | `--stuic-color-background`       | Bar label color                   |
| `--stuic-gantt-bar-font-size`         | `--text-xs`                      | Bar label size                    |
| `--stuic-gantt-bar-padding-inline`    | `0.375rem`                       | Bar label inset                   |
| `--stuic-gantt-bar-progress-bg`       | bar color, darkened              | The `progress` fill               |
| `--stuic-gantt-bar-opacity-disabled`  | `0.45`                           | Disabled bar                      |
| `--stuic-gantt-milestone-size`        | `0.875rem`                       | Diamond size                      |
| `--stuic-gantt-lane-gap`              | `0.25rem`                        | Between stacked lanes             |
| `--stuic-gantt-lane-padding`          | not declared (see below)         | Room above and below the lanes    |
| `--stuic-gantt-strip-height`          | `1.5rem`                         | Minimum height of a row's strip   |
| `--stuic-gantt-strip-font-size`       | `--text-sm`                      | Strip text size, its label's too  |
| `--stuic-gantt-strip-text`            | `--stuic-color-muted-foreground` | Strip text color, its label's too |
| `--stuic-gantt-bar-opacity-moving`    | `0.35`                           | A bar's old place while it moves  |
| `--stuic-gantt-bar-shadow-moving`     | a soft drop shadow               | The bar under the pointer         |
| `--stuic-gantt-range-bg`              | translucent primary              | The range while it is dragged     |
| `--stuic-gantt-range-border-color`    | `--stuic-color-primary`          | Its two ends                      |
| `--stuic-gantt-drag-label-bg`         | `--stuic-color-foreground`       | The dates (or row) at the pointer |
| `--stuic-gantt-drag-label-text`       | `--stuic-color-background`       | Their color                       |
| `--stuic-gantt-drag-label-font-size`  | `--text-sm`                      | Their size                        |
| `--stuic-gantt-drag-label-padding`    | `0.125rem 0.5rem`                | Their padding                     |
| `--stuic-gantt-empty-padding`         | `2rem 1rem`                      | Empty area padding                |
| `--stuic-gantt-invalid-padding`       | `2rem 1rem`                      | Undrawable-window area padding    |
| `--stuic-gantt-invalid-text`          | `--stuic-color-muted-foreground` | The built-in message's color      |

Structural tokens are resolved as fallbacks at the usage sites, so
`--stuic-gantt-radius` → `--stuic-radius-container` (the frame),
`--stuic-gantt-bar-radius` → `--stuic-radius` (bars),
`--stuic-gantt-border-width` → `--stuic-border-width`, and
`--stuic-gantt-transition` → `--stuic-transition`.

`--stuic-gantt-label-bg` and `--stuic-gantt-header-weekend-bg` are not declared either: each
falls back to another Gantt token, read where it is used, so an override of that token on the
chart itself still reaches them. By default the left column takes the header's color, framing
the body (`--stuic-gantt-bg`) on two sides, and the header's weekend cells take the body's
weekend shading, so it runs unbroken from top to bottom. Set either token to break the link:

```svelte
<Gantt
	style="--stuic-gantt-header-weekend-bg: color-mix(in oklab, var(--stuic-gantt-header-bg) 90%, black);"
	…
/>
```

`--stuic-gantt-lane-padding` is not declared because its default is computed: half of what
`--stuic-gantt-row-height` leaves around one bar, which keeps a row with a single lane at
that height and its bar in the middle. Set it for rows packed more tightly. With stacking
on, the left column's top padding is computed too, to put the label level with the first
lane; `--stuic-gantt-label-padding` sets the other three sides.

`--stuic-gantt-today-color` is an override hook too, because its two roles default
differently: the line is a fill (`--stuic-color-destructive`), the header flag is text
(`--stuic-color-surface-destructive-foreground`, which stays legible where the raw intent
often does not). Set the token and both follow it.

## Data attributes

Kept in `unstyled` mode too — they describe the data, not the styling.

| Element           | Attributes                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| root              | `data-unit`, `data-fit`, `data-labels`, `data-bar-labels`, `data-invalid` (the reason, while undrawable)                                               |
| root, opted in    | `data-overlap` (`"stack"` only), `data-row-strip` (`renderRowStrip` is set)                                                                            |
| header group cell | `data-group` (`"2026-09"` / `"2026"`)                                                                                                                  |
| header unit cell  | `data-date`, `data-weekend`, `data-today`                                                                                                              |
| gridline          | `data-weekend`, `data-today`                                                                                                                           |
| today line        | `data-today-marker`                                                                                                                                    |
| root, dragging    | `data-select-range` (`onSelectRange` is set), `data-dragging` (`"range"` / `"move"`, while it lasts)                                                   |
| row               | `data-row-id`, `data-drag-target` (the drag is in this row)                                                                                            |
| dragged range     | `data-range`; the label at the pointer: `data-drag-label`, `data-flip` (it is left of it)                                                              |
| bar               | `data-kind` (`bar`/`milestone`), `data-intent`, `data-inset`, `data-disabled`, `data-clipped-start`, `data-clipped-end`, `data-movable`, `data-moving` |
| bar, stacked      | `data-lane` (`"0"` is the top one)                                                                                                                     |
| row strip         | `data-strip`; its cells: `data-date`, `data-weekend`, `data-today`                                                                                     |
| bar being dragged | `data-ghost`, and a bar's `data-kind`, `data-intent`, `data-inset`, `data-disabled`, `data-clipped-*`, `data-lane`                                     |
