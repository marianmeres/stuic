import type { TranslateFn } from "../../types.js";
import { isPlainObject } from "../../utils/is-plain-object.js";
import { replaceMap } from "../../utils/replace-map.js";

/**
 * The built-in (English) message catalog of `Gantt`: what the chart says in place
 * of itself when its window cannot be drawn. Also the fallback of every other
 * bundled locale, so a locale missing a key still renders text.
 *
 * The built-in texts name no numbers, but a catalog of yours may: `invalid_too_many_columns`
 * is looked up with `{columns}` (what the window needs), `{limit}` and `{unit}`,
 * `invalid_date` with `{which}` (`from` / `to`). Placeholders are single-brace.
 */
export const GANTT_MESSAGES_EN = {
	/** The window needs more columns than `GANTT_MAX_COLUMNS` */
	invalid_too_many_columns: "This period is too long to show. Choose a shorter one.",
	/** `from` is after `to` */
	invalid_backwards: "This period ends before it starts.",
	/** An end of the window is not a date */
	invalid_date: "This period has a date that could not be read.",
};

/** Every message key `Gantt` may look up. */
export type GanttMessageKey = keyof typeof GANTT_MESSAGES_EN;

/** A (possibly partial) catalog for one locale. */
export type GanttMessages = Record<GanttMessageKey, string>;

/**
 * Builds the `t` prop of `Gantt` from a message catalog. Unknown or untranslated keys
 * fall back to `fallbackMessages` (English by default), so a catalog may safely be
 * partial and never renders a raw key.
 *
 * @example
 * ```svelte
 * <script>
 *   import { Gantt, createGanttT, GANTT_MESSAGES_SK } from "@marianmeres/stuic";
 *   const t = createGanttT({
 *     ...GANTT_MESSAGES_SK,
 *     invalid_too_many_columns: "Najviac {limit} dní naraz. Vyberte kratšie obdobie.",
 *   });
 * </script>
 *
 * <Gantt {rows} {from} {to} {t} />
 * ```
 */
export function createGanttT(
	messages: Partial<GanttMessages> | Record<string, string>,
	fallbackMessages: Partial<GanttMessages> | Record<string, string> = GANTT_MESSAGES_EN
): TranslateFn {
	return (k, values = null, fallback = "") => {
		const out =
			(messages as Record<string, string>)[k] ??
			(fallbackMessages as Record<string, string>)[k] ??
			(typeof fallback === "string" ? fallback : k);
		return isPlainObject(values)
			? replaceMap(out, values as Record<string, string>, {
					preSearchKeyTransform: (k) => `{${k}}`,
				})
			: out;
	};
}

/** The component's built-in English `t`. */
export const t_default: TranslateFn = createGanttT(GANTT_MESSAGES_EN);
