import type { GanttMessages } from "./i18n.js";

/**
 * Slovak message catalog for `Gantt`. Opt-in — English stays the built-in default,
 * and this module is only pulled into a bundle when it is actually imported (the
 * component itself never references it).
 *
 * @example
 * ```svelte
 * <script>
 *   import { Gantt, createGanttT, GANTT_MESSAGES_SK } from "@marianmeres/stuic";
 *   const t = createGanttT(GANTT_MESSAGES_SK);
 * </script>
 *
 * <Gantt {rows} {from} {to} locale="sk" {t} />
 * ```
 */
export const GANTT_MESSAGES_SK: GanttMessages = {
	invalid_too_many_columns: "Toto obdobie je príliš dlhé na zobrazenie. Vyberte kratšie.",
	invalid_backwards: "Toto obdobie sa končí skôr, než sa začína.",
	invalid_date: "Toto obdobie obsahuje dátum, ktorý sa nepodarilo prečítať.",
};
