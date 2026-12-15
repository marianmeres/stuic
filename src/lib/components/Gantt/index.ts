export {
	default as Gantt,
	type Props as GanttProps,
	type GanttRow,
	type GanttBar,
	type GanttBarLabels,
	type GanttMoveBarDetail,
	type GanttOverlap,
	type GanttSelectDetail,
	type GanttSelectRangeDetail,
} from "./Gantt.svelte";

export {
	buildGanttAxis,
	ganttAxisProblem,
	placeRange,
	placePoint,
	dayToFraction,
	boundsOf,
	isoWeekNumber,
	GANTT_MAX_COLUMNS,
	type GanttAxis,
	type GanttAxisOptions,
	type GanttAxisProblem,
	type GanttColumn,
	type GanttGroup,
	type GanttPlacement,
	type GanttDateInput,
	type GanttUnit,
} from "./gantt-geometry.js";

export {
	createGanttT,
	GANTT_MESSAGES_EN,
	type GanttMessageKey,
	type GanttMessages,
} from "./i18n.js";

// Opt-in locale: only bundled when imported (the component never references it).
export { GANTT_MESSAGES_SK } from "./i18n-sk.js";
