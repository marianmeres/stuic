<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import type { THC } from "../Thc/index.js";
	import { tr, type MaybeLocalized } from "../../utils/tr.js";
	import { twMerge } from "../../utils/tw-merge.js";
	import Thc from "../Thc/Thc.svelte";

	export interface TabbedMenuItem {
		id: string | number;
		label: THC | MaybeLocalized;
		disabled?: boolean;
		class?: string;
		data?: Record<string, any>;
		/**
		 * Asked before the tab is selected, with the click that selects it (a key press
		 * that activates a tab arrives as a click too). Return `false` to keep the
		 * selection where it is. On a tab with an `href`, `event.preventDefault()` stops
		 * the navigation. The two are independent.
		 */
		onSelect?: (event: MouseEvent) => void | boolean;
		/**
		 * Draws the tab as a link (`<a role="tab">`). A click the browser takes elsewhere
		 * (a modifier held, or not the primary button) selects nothing here.
		 */
		href?: string;
	}

	export interface Props extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
		items: TabbedMenuItem[];
		value?: string | number;
		disabled?: boolean;
		onSelect?: (item: TabbedMenuItem) => void;
		orientation?: "horizontal" | "vertical";
		/**
		 * Locale for `MaybeLocalized` label resolution — one locale, or a chain
		 * in order of preference (e.g. `[user.locale, "en"]`). A missing
		 * translation falls back along the chain, then to the label's first
		 * non-empty entry.
		 */
		locale?: string | string[];
		//
		class?: string;
		classItem?: string;
		classButton?: string;
		classButtonActive?: string;
		classButtonDisabled?: string;
		//
		unstyled?: boolean;
		//
		el?: HTMLUListElement;
	}
</script>

<script lang="ts">
	//
	let {
		items,
		value = $bindable(),
		disabled,
		onSelect,
		orientation = "horizontal",
		locale,
		//
		class: classProp,
		classItem,
		classButton,
		classButtonActive,
		classButtonDisabled,
		//
		unstyled,
		//
		el = $bindable(),
		...rest
	}: Props = $props();

	// The `label` accepts both THC and MaybeLocalized. Since MaybeLocalized's
	// `Record<string, string>` shape has no discriminator key that Thc recognizes
	// (`text`/`html`/`component`/`snippet`), a locale-keyed object would otherwise
	// fall through to Thc's string-cast fallback and render as `[object Object]`.
	// So we detect that case here and resolve it via `tr()` before handing to Thc.
	function resolveLabel(label: TabbedMenuItem["label"]): THC {
		if (
			label &&
			typeof label === "object" &&
			typeof label !== "function" &&
			!("text" in label) &&
			!("html" in label) &&
			!("component" in label) &&
			!("snippet" in label)
		) {
			return tr(label as MaybeLocalized, locale);
		}
		return label as THC;
	}

	let buttonEls = $state<Record<string | number, HTMLButtonElement | HTMLAnchorElement>>(
		{}
	);

	const isEnabled = (item: TabbedMenuItem) => !item.disabled && !disabled;

	// The one tab in the tab order (roving tabindex): the selected one, or the first
	// enabled one when `value` matches no item, so that Tab can enter any bar that has a
	// tab to offer.
	let tabStopId = $derived(
		(items.find((i) => i.id === value) ?? items.find(isEnabled))?.id
	);

	// A click on a link that the browser takes elsewhere: a new tab or window, a download.
	function isModifiedClick(e: MouseEvent) {
		return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
	}

	// Every activation of a tab is a click: a pointer's, the element's own answer to a key
	// (Enter and Space on a button, Enter on an anchor), or the one `handleKeydown` makes
	// of Space on an anchor. So this is the only way in, and `item.onSelect` always gets
	// a MouseEvent.
	function handleClick(e: MouseEvent, item: TabbedMenuItem) {
		if (item.disabled || disabled) {
			// what is left to stop is an anchor tab's link
			e.preventDefault();
			return;
		}
		// this page stays where it is, and so does the selection
		if (item.href && isModifiedClick(e)) return;
		// item-level handler takes priority
		if (item.onSelect?.(e) === false) return;
		value = item.id;
		onSelect?.(item);
	}

	// The nearest enabled tab after (`step` 1) or before (-1) `item`, around the ends.
	// Counted from the item's own place among `items`, because the focused tab may be a
	// disabled one (a selected tab keeps the tab stop when disabled). None when no other
	// tab is enabled.
	function enabledSibling(item: TabbedMenuItem, step: 1 | -1) {
		const count = items.length;
		const from = items.findIndex((i) => i.id === item.id);
		for (let n = 1; n < count; n++) {
			const sibling = items[(from + step * n + count) % count];
			if (isEnabled(sibling)) return sibling;
		}
	}

	function handleKeydown(e: KeyboardEvent, item: TabbedMenuItem) {
		const enabledItems = items.filter(isEnabled);

		if (["ArrowRight", "ArrowDown"].includes(e.key)) {
			e.preventDefault();
			const nextItem = enabledSibling(item, 1);
			if (nextItem) buttonEls[nextItem.id]?.focus();
		} else if (["ArrowLeft", "ArrowUp"].includes(e.key)) {
			e.preventDefault();
			const prevItem = enabledSibling(item, -1);
			if (prevItem) buttonEls[prevItem.id]?.focus();
		} else if (e.key === " " && item.href) {
			// A link answers to Enter alone, a tab to Space as well: Space is the link's
			// click, once per press, so it is followed and selected exactly as Enter is.
			// Enter here, and both keys on a button tab, are the element's own activation.
			e.preventDefault();
			if (!e.repeat) buttonEls[item.id]?.click();
		} else if (e.key === "Home") {
			e.preventDefault();
			const firstItem = enabledItems[0];
			if (firstItem) buttonEls[firstItem.id]?.focus();
		} else if (e.key === "End") {
			e.preventDefault();
			const lastItem = enabledItems[enabledItems.length - 1];
			if (lastItem) buttonEls[lastItem.id]?.focus();
		}
	}

	function getTabClass(item: TabbedMenuItem): string {
		const isActive = value === item.id;
		const isDisabled = item.disabled || disabled;

		return twMerge(
			!unstyled && "stuic-tabbed-menu-tab",
			classButton,
			isActive && classButtonActive,
			isDisabled && classButtonDisabled,
			item.class
		);
	}
</script>

{#if items.length}
	<ul
		bind:this={el}
		class={twMerge(!unstyled && "stuic-tabbed-menu", classProp)}
		role="tablist"
		aria-orientation={orientation}
		data-orientation={orientation}
		{...rest}
	>
		{#each items as item (item.id)}
			{@const props = {
				role: "tab",
				["aria-selected"]: value === item.id,
				["aria-disabled"]: item.disabled || disabled || undefined,
				tabindex: tabStopId === item.id ? 0 : -1,
				class: getTabClass(item),
				onclick: (e: MouseEvent) => handleClick(e, item),
				onkeydown: (e: KeyboardEvent) => handleKeydown(e, item),
			}}
			<li
				class={twMerge(!unstyled && "stuic-tabbed-menu-item", classItem)}
				role="presentation"
			>
				{#if item.href}
					<a href={item.href} {...props} bind:this={buttonEls[item.id]}>
						<Thc thc={resolveLabel(item.label)} />
					</a>
				{:else}
					<button type="button" {...props} bind:this={buttonEls[item.id]}>
						<Thc thc={resolveLabel(item.label)} />
					</button>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
