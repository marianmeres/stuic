<script lang="ts" module>
	import type { Props as ButtonGroupRadioProps } from "../ButtonGroupRadio/ButtonGroupRadio.svelte";
	import type { ColorSchemePreference } from "./color-scheme.svelte.js";

	/** Translated strings. Defaults are English. */
	export interface ColorSchemeSwitcherLabels {
		/** Accessible name of the radiogroup. Default: "Color scheme". */
		group?: string;
		/** Default: "System". */
		system?: string;
		/** Default: "Light mode". */
		light?: string;
		/** Default: "Dark mode". */
		dark?: string;
	}

	/**
	 * How the choice is offered: a segmented control with every preference in view
	 * (`"group"`), or one button that steps through them (`"cycle"`).
	 */
	export type ColorSchemeSwitcherVariant = "group" | "cycle";

	export interface Props {
		/**
		 * `"group"` (default): a radiogroup, one segment per preference.
		 * `"cycle"`: a single ghost `Button` showing the active preference; each
		 * click moves to the next one in `options` and wraps around.
		 */
		variant?: ColorSchemeSwitcherVariant;
		/**
		 * Which preferences to offer, in order. Default: system, light, dark.
		 * Without "system" the pair mirrors `ColorScheme.current` (what is on
		 * screen) instead of the stored preference, so a viewer who never chose
		 * still sees one segment active.
		 */
		options?: ColorSchemePreference[];
		/**
		 * Render the label text next to each icon. Default: icon-only, each
		 * segment (or the cycle button) named by `aria-label` and (see
		 * `tooltips`) a tooltip.
		 */
		showLabels?: boolean;
		/**
		 * Tooltip on each icon-only segment, or on the icon-only cycle button.
		 * Default: true. Ignored with `showLabels`.
		 */
		tooltips?: boolean;
		labels?: ColorSchemeSwitcherLabels;
		/**
		 * Icon markup per preference (an SVG string, e.g. from
		 * `@marianmeres/icons-fns`). Defaults: monitor, sun, moon; for
		 * `variant="cycle"` half-filled circle, sun, moon.
		 */
		icons?: Partial<Record<ColorSchemePreference, string>>;
		/** Forwarded to `ButtonGroupRadio`, or to `Button` for `variant="cycle"`. */
		size?: ButtonGroupRadioProps["size"];
		disabled?: boolean;
		/**
		 * Skip the component's own class (compact width, icon sizing). The group
		 * is then a plain full-width `ButtonGroupRadio`, the cycle button a plain
		 * ghost `Button`.
		 */
		unstyled?: boolean;
		/** Merged onto the radiogroup, or onto the cycle button. */
		class?: string;
		/** `variant="group"` only. */
		classButton?: string;
		/** `variant="group"` only. */
		classButtonActive?: string;
		style?: string;
		/** The radiogroup element, or the cycle button (bindable). */
		el?: HTMLDivElement | HTMLButtonElement;
	}
</script>

<script lang="ts">
	// Direct imports: the barrel's `iconSun` / `iconMoon` are the Lucide ones.
	import { iconBsCircleHalf } from "@marianmeres/icons-fns/bootstrap/iconBsCircleHalf.js";
	import { iconBsMoon } from "@marianmeres/icons-fns/bootstrap/iconBsMoon.js";
	import { iconBsSun } from "@marianmeres/icons-fns/bootstrap/iconBsSun.js";
	import { iconMonitor, iconMoon, iconSun } from "../../icons/index.js";
	import { twMerge } from "../../utils/tw-merge.js";
	import Button from "../Button/Button.svelte";
	import ButtonGroupRadio from "../ButtonGroupRadio/ButtonGroupRadio.svelte";
	import IconSwap from "../IconSwap/IconSwap.svelte";
	import { ColorScheme } from "./color-scheme.svelte.js";

	let {
		variant = "group",
		options = ["system", "light", "dark"],
		showLabels = false,
		tooltips = true,
		labels,
		icons,
		size = "md",
		disabled,
		unstyled = false,
		class: classProp,
		classButton,
		classButtonActive,
		style,
		el = $bindable(),
	}: Props = $props();

	const CLS = "stuic-color-scheme-switcher";

	const L = $derived({
		group: labels?.group ?? "Color scheme",
		system: labels?.system ?? "System",
		light: labels?.light ?? "Light mode",
		dark: labels?.dark ?? "Dark mode",
	});

	// One icon at a time shows the state in the cycle button, so all three come from
	// one set (Bootstrap, which has the half-filled circle): the stroke weight would
	// otherwise change from click to click.
	const DEFAULT_ICON = $derived(
		variant === "cycle"
			? { system: iconBsCircleHalf, light: iconBsSun, dark: iconBsMoon }
			: { system: iconMonitor, light: iconSun, dark: iconMoon }
	);

	const ICON = $derived({
		system: icons?.system ?? DEFAULT_ICON.system({ size: 16 }),
		light: icons?.light ?? DEFAULT_ICON.light({ size: 16 }),
		dark: icons?.dark ?? DEFAULT_ICON.dark({ size: 16 }),
	} satisfies Record<ColorSchemePreference, string>);

	// What is active. With "system" on offer that is the stored preference
	// (`ColorScheme.preference`). A light/dark pair has no segment for "nothing
	// stored", so it mirrors what is on screen (`ColorScheme.current`) instead.
	// Both getters are reactive, so an outside change — the avatar menu, another
	// tab, the OS while following — moves the active segment on its own. No
	// local copy of the state: the runtime is the single source of truth.
	const value = $derived(
		options.includes(ColorScheme.SYSTEM) ? ColorScheme.preference : ColorScheme.current
	);

	const content = (preference: ColorSchemePreference) =>
		showLabels ? `${ICON[preference]}<span>${L[preference]}</span>` : ICON[preference];

	const bgrOptions = $derived(
		options.map((preference) => ({ value: preference, label: content(preference) }))
	);

	// Icon-only segments carry their name as `aria-label` (an SVG has no text)
	// and, by default, as a tooltip. With visible labels the text names them.
	// `data-icon-only` is what the CSS keys on to make them square (a circle
	// under the group's default pill radius).
	function buttonProps(index: number) {
		if (showLabels) return undefined;
		const label = L[options[index]];
		return {
			"aria-label": label,
			"data-icon-only": "",
			tooltip: tooltips ? label : undefined,
		};
	}

	// The cycle button renders all three states, whatever `options` offers, and only
	// moves the visible one:
	// - Hydration. The server knows no preference and renders "system". Svelte does not
	//   repair a mismatched {@html}, so a lone icon would stay the server's for a viewer
	//   who had stored "dark". Attributes are repaired, and those are what moves here.
	// - A stored preference that is not on offer still shows as what it is.
	const STATES: ColorSchemePreference[] = ["system", "light", "dark"];

	const cycleLabel = $derived(`${L.group}: ${L[value]}`);

	// A value that is not on offer (index -1) steps to the first option.
	function cycle() {
		if (!options.length) return;
		ColorScheme.setPreference(options[(options.indexOf(value) + 1) % options.length]);
	}
</script>

{#if variant === "cycle"}
	<!-- type: inside a form it must not submit -->
	<Button
		bind:el={() => el, (v) => (el = v as HTMLButtonElement | undefined)}
		type="button"
		variant="ghost"
		{size}
		{disabled}
		roundedFull
		iconButton={!showLabels}
		aria-label={cycleLabel}
		tooltip={tooltips && !showLabels ? cycleLabel : undefined}
		class={twMerge(!unstyled && CLS, classProp)}
		{style}
		onclick={cycle}
	>
		<IconSwap states={STATES.map(content)} active={STATES.indexOf(value)} />
	</Button>
{:else}
	<ButtonGroupRadio
		bind:el={
			() => el as HTMLDivElement | undefined,
			(v) => (el = v as HTMLDivElement | undefined)
		}
		options={bgrOptions}
		{value}
		{size}
		{disabled}
		aria-label={L.group}
		class={twMerge(!unstyled && CLS, classProp)}
		{classButton}
		{classButtonActive}
		{style}
		{buttonProps}
		onButtonClick={(index) => {
			ColorScheme.setPreference(options[index]);
		}}
	/>
{/if}
