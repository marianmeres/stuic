// Re-export core API from @marianmeres/design-tokens
export {
	generateCssTokens,
	generateThemeCss,
	toCssString,
} from "@marianmeres/design-tokens";
export type {
	ColorPair,
	ColorValue,
	GeneratedTokens,
	IntentColorKey,
	RolePairedKey,
	RoleSingleKey,
	SingleColor,
	ThemeSchema,
	TokenSchema,
	WithOptional,
	WithRequired,
} from "@marianmeres/design-tokens";

import type { IntentColorKey } from "@marianmeres/design-tokens";

/**
 * Every intent a component's `intent` prop accepts: the five a theme must define
 * (`IntentColorKey`) plus `info`, the quiet semantic intent for neutral information.
 *
 * A theme schema may leave `info` out, and a stylesheet generated from such a schema has
 * no `--stuic-color-info*` tokens. So every component reads them with a fallback: `info`
 * then draws as `primary` (or, where a component drew `info` before the theme had it,
 * as that earlier neutral look). Every bundled theme defines it.
 */
export type IntentKey = IntentColorKey | "info";
