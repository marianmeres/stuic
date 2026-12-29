<script lang="ts">
	import {
		Gantt,
		Button,
		ButtonGroupRadio,
		EmptyState,
		addDaysIso,
		iconCalendar,
		type GanttBar,
		type GanttColumn,
		type GanttMoveBarDetail,
		type GanttRow,
		type GanttSelectDetail,
		type GanttSelectRangeDetail,
		type GanttUnit,
	} from "#lib/index.js";

	// A classic project plan: one bar per task, progress, milestones.
	const PLAN: GanttRow[] = [
		{
			id: "discovery",
			label: "Discovery",
			description: "Research & scoping",
			bars: [
				{
					from: "2026-09-01",
					to: "2026-09-08",
					label: "Interviews",
					intent: "accent",
					progress: 1,
				},
			],
		},
		{
			id: "design",
			label: "Design",
			description: "2 people",
			bars: [
				{
					from: "2026-09-07",
					to: "2026-09-18",
					label: "Wireframes → hi-fi",
					intent: "primary",
					progress: 0.65,
				},
			],
		},
		{
			id: "build",
			label: "Build",
			description: "Frontend + API",
			bars: [
				{
					from: "2026-09-15",
					to: "2026-10-09",
					label: "Implementation",
					intent: "primary",
					progress: 0.2,
				},
			],
		},
		{
			id: "qa",
			label: "QA",
			bars: [
				{ from: "2026-10-05", to: "2026-10-14", label: "Test pass", intent: "warning" },
			],
		},
		{
			id: "launch",
			label: "Launch",
			bars: [
				{ from: "2026-09-18", milestone: true, label: "Design freeze" },
				{ from: "2026-10-15", milestone: true, label: "Go live", intent: "success" },
				{
					from: "2026-10-16",
					to: "2026-10-20",
					label: "Hypercare (planned)",
					intent: "info",
				},
			],
		},
		{
			id: "blocked",
			label: "Legal review",
			description: "waiting on counsel",
			bars: [{ from: "2026-09-22", to: "2026-09-25", label: "On hold", disabled: true }],
		},
	];

	// A resource view: several bars per row, and an `inset` emphasis range — the wide bar
	// is the truck's whole occupancy, the thin one the event days. The two are one job, so
	// they share a `group` and move together.
	const FLEET: GanttRow[] = [
		{
			id: "truck-1",
			label: "Truck #1",
			description: "7.5t",
			bars: [
				{
					from: "2026-09-02",
					to: "2026-09-06",
					intent: "primary",
					title: "Job A — transport out to return",
					group: "job-a",
				},
				{
					from: "2026-09-03",
					to: "2026-09-05",
					inset: true,
					intent: "success",
					title: "Job A — event days",
					group: "job-a",
				},
				{ from: "2026-09-10", to: "2026-09-12", intent: "primary", title: "Job C" },
			],
		},
		{
			id: "truck-2",
			label: "Truck #2",
			description: "3.5t",
			bars: [
				{ from: "2026-09-04", to: "2026-09-09", intent: "accent", title: "Job B" },
				{
					from: "2026-09-08",
					to: "2026-09-11",
					intent: "destructive",
					title: "Job D — double booked",
				},
			],
		},
		{
			id: "crew-mm",
			label: "M. Meres",
			description: "crew",
			bars: [
				{ from: "2026-09-01", to: "2026-09-03", intent: "accent" },
				{ from: "2026-09-07", to: "2026-09-14", intent: "accent" },
			],
		},
	];

	// The chart only reports what was selected or moved; changing the rows is the page's
	// own doing
	let plan = $state.raw(PLAN);
	let fleet = $state.raw(FLEET);

	function reschedule({ bar, rowIndex, from, to }: GanttMoveBarDetail) {
		plan = plan.map((row, i) =>
			i === rowIndex
				? { ...row, bars: row.bars.map((b) => (b === bar ? { ...b, from, to } : b)) }
				: row
		);
	}

	// Job A is two bars, its event days inside its transport. They move together on the
	// chart (`group`), and the callback comes once, for the one that was grabbed. So the
	// page takes the other one along, by the same number of days.
	function reassign({ bar, rowIndex, toRowIndex, shiftDays }: GanttMoveBarDetail) {
		const moved = fleet[rowIndex].bars.filter(
			(b) => b === bar || (b.group !== undefined && b.group === bar.group)
		);
		const shift = (b: GanttBar): GanttBar => ({
			...b,
			from: addDaysIso(b.from as string, shiftDays),
			to: addDaysIso((b.to ?? b.from) as string, shiftDays),
		});
		fleet = fleet.map((row, i) => {
			let bars = row.bars;
			if (i === rowIndex) bars = bars.filter((b) => !moved.includes(b));
			if (i === toRowIndex) bars = [...bars, ...moved.map(shift)];
			return bars === row.bars ? row : { ...row, bars };
		});
	}

	function book({ from, to, rowIndex, via }: GanttSelectRangeDetail) {
		lastSelection = `${from} → ${to}, via ${via}`;
		fleet = fleet.map((row, i) =>
			i === rowIndex
				? { ...row, bars: [...row.bars, { from, to, intent: "info", title: "Booked" }] }
				: row
		);
	}

	// The same bars, for a page of their own: who is booked twice, and how full each day is
	const CAPACITY = 1;

	/** Bookings of a row that touch a column (a day, or a whole week or month) */
	function bookedIn(row: GanttRow, column: GanttColumn) {
		const last = addDaysIso(column.date, column.days - 1);
		return row.bars.filter(
			(b) =>
				!b.inset &&
				!b.milestone &&
				(b.from as string) <= last &&
				((b.to ?? b.from) as string) >= column.date
		).length;
	}

	let stacked = $state(true);
	let rowsOnly = $state(false);
	let lastSelection = $state("");

	// ButtonGroupRadio binds a plain string; the union is derived from it
	let unitValue = $state("day");
	let unit = $derived(unitValue as GanttUnit);
	let unitWidth = $state(34);
	// the ten-year window below: too many day columns, fine as weeks or months
	let wideUnitValue = $state("day");
	let wideUnit = $derived(wideUnitValue as GanttUnit);
	let selected = $state<string>("");

	function onSelect(d: GanttSelectDetail) {
		selected = `${d.row.label} · bar ${d.barIndex} · ${d.bar.from}${
			d.bar.to ? ` → ${d.bar.to}` : ""
		}`;
	}
</script>

<div class="space-y-10 p-4">
	<div>
		<h1 class="mb-2 text-2xl font-bold">Gantt</h1>
		<p class="text-(--stuic-color-muted-foreground)">
			Whole-day ranges on a shared time axis. Bars are ranges (inclusive at both ends),
			milestones are points.
		</p>
	</div>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Project plan — progress, milestones, today</h2>
		<div class="flex flex-wrap items-center gap-4">
			<ButtonGroupRadio
				bind:value={unitValue}
				options={[
					{ value: "day", label: "Day" },
					{ value: "week", label: "Week" },
					{ value: "month", label: "Month" },
				]}
				size="sm"
			/>
			<label class="flex items-center gap-2 text-sm">
				Zoom
				<input type="range" min="12" max="80" bind:value={unitWidth} />
				<span class="tabular-nums">{unitWidth}px</span>
			</label>
		</div>

		<Gantt
			rows={plan}
			{unit}
			{unitWidth}
			from="2026-09-01"
			to="2026-10-31"
			today="2026-09-24"
			locale="en-GB"
			{onSelect}
			onMoveBar={reschedule}
		/>

		<p class="text-(--stuic-color-muted-foreground) text-sm">
			Selected: <code>{selected || "—"}</code>. <code>onMoveBar</code>: drag a bar or a
			milestone with the mouse to reschedule it, by whole days at every scale.
		</p>
	</section>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">
			Resources — several bars per row, <code>overlap="stack"</code>, a strip of loads
		</h2>
		<p class="text-(--stuic-color-muted-foreground)">
			<code>onSelectRange</code>: click a day, or drag across several with the mouse, to
			book them. <code>onMoveBar</code> with <code>moveAcrossRows</code>: drag a bar to
			other days or to another truck; job A is two bars with one <code>group</code>, so
			they go together. Esc cancels a drag.
		</p>
		<div class="flex flex-wrap items-center gap-4 text-sm">
			<label class="flex items-center gap-2">
				<input type="checkbox" bind:checked={stacked} />
				<code>overlap="stack"</code>
			</label>
			<label class="flex items-center gap-2">
				<input type="checkbox" bind:checked={rowsOnly} />
				<code>moveAcrossRows="only"</code>: another truck, the same days
			</label>
			<span>Last booked: <code>{lastSelection || "—"}</code></span>
		</div>
		<Gantt
			rows={fleet}
			overlap={stacked ? "stack" : "line"}
			onSelectRange={book}
			onMoveBar={reassign}
			moveAcrossRows={rowsOnly ? "only" : true}
			from="2026-08-31"
			to="2026-09-20"
			today="2026-09-08"
			locale="en-GB"
			unitWidth={38}
		>
			{#snippet renderCorner()}
				<span class="text-(--stuic-color-muted-foreground)">Resource</span>
			{/snippet}
			{#snippet renderRowStrip({ row, column })}
				{@const booked = bookedIn(row, column)}
				{#if booked}
					<span
						class={booked > CAPACITY
							? "text-(--stuic-color-surface-destructive-foreground) font-bold"
							: undefined}
						title="{column.date}: {booked} of {CAPACITY}"
					>
						{booked}<span class="sr-only">{" "}booked on {column.date}</span>
					</span>
				{/if}
			{/snippet}
			{#snippet renderRowStripLabel()}load{/snippet}
		</Gantt>
	</section>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">
			<code>unitWidth="fit"</code> — no scroll, labels after the bars
		</h2>
		<Gantt
			rows={PLAN.slice(0, 4)}
			unit="week"
			unitWidth="fit"
			barLabels="after"
			today="2026-09-24"
			locale="en-GB"
		/>
	</section>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">No labels, sticky header, month scale</h2>
		<Gantt
			rows={PLAN.map((r) => ({ ...r, label: undefined, description: undefined }))}
			unit="month"
			barLabels="none"
			from="2026-01-01"
			to="2026-12-31"
			today="2026-09-24"
			locale="en-GB"
			style="--stuic-gantt-max-height: 11rem;"
		/>
	</section>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Empty</h2>
		<Gantt rows={[]} from="2026-09-01" to="2026-09-21" today="2026-09-08">
			{#snippet empty()}
				<EmptyState
					icon={{ html: iconCalendar({ size: 40 }) }}
					title="Nothing planned"
					description="Widen the window, or the calendar really is clear."
				>
					{#snippet actions()}
						<Button size="sm">Add a task</Button>
					{/snippet}
				</EmptyState>
			{/snippet}
		</Gantt>
	</section>

	<!-- ------------------------------------------------------------------ -->
	<section class="space-y-3">
		<h2 class="text-lg font-semibold">A window that cannot be drawn</h2>
		<p class="text-(--stuic-color-muted-foreground)">
			Ten years of day columns is more than the chart builds (2000). It keeps its frame
			and says so instead of throwing; the same window draws as weeks or months.
		</p>
		<ButtonGroupRadio
			bind:value={wideUnitValue}
			options={[
				{ value: "day", label: "Day" },
				{ value: "week", label: "Week" },
				{ value: "month", label: "Month" },
			]}
			size="sm"
		/>
		<Gantt
			rows={PLAN}
			unit={wideUnit}
			from="2020-01-01"
			to="2030-01-01"
			today="2026-09-24"
			locale="en-GB"
			barLabels="none"
			style="--stuic-gantt-max-height: 14rem;"
		/>

		<p class="text-(--stuic-color-muted-foreground)">
			The <code>invalid</code> snippet replaces the built-in message and gets the reason,
			here a window whose <code>from</code> is after its <code>to</code>.
		</p>
		<Gantt rows={PLAN} from="2026-10-01" to="2026-09-01" today="2026-09-24">
			{#snippet invalid(problem)}
				<EmptyState
					icon={{ html: iconCalendar({ size: 40 }) }}
					title="This period is not valid"
					description="Reason: {problem.reason}. Pick the start before the end."
				/>
			{/snippet}
		</Gantt>
	</section>
</div>
