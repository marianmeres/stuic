<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
	import type { THC } from "../Thc/Thc.svelte";

	/**
	 * What an item's `attrs` may put on its rendered row: typically the `data-*` hooks a
	 * consumer's tests select on, or a `title`. `null`/`undefined` values omit the
	 * attribute.
	 *
	 * The type refuses what the menu owns: `id` (the keyboard-navigation target), `role`,
	 * `tabindex` and `aria-expanded` (the menu's ARIA contract), `class` (use the item's
	 * `class` field), the `onclick`/`onmouseenter` handlers (use `onSelect`), and the row's
	 * own state hooks (`data-focused`, `data-active`, `data-size`, `data-touch-friendly`,
	 * which its styling reads).
	 */
	export type DropdownMenuItemAttrs = Omit<
		HTMLAttributes<HTMLElement>,
		| "id"
		| "role"
		| "tabindex"
		| "aria-expanded"
		| "class"
		| "children"
		| "onclick"
		| "onmouseenter"
	> & {
		"data-focused"?: never;
		"data-active"?: never;
		"data-size"?: never;
		"data-touch-friendly"?: never;
	};

	/**
	 * Valid positions for dropdown placement relative to the trigger element.
	 */
	export type DropdownMenuPosition =
		| "top"
		| "top-left"
		| "top-right"
		| "top-span-left"
		| "top-span-right"
		| "bottom"
		| "bottom-left"
		| "bottom-right"
		| "bottom-span-left"
		| "bottom-span-right"
		| "left"
		| "right";

	/** Base properties shared by most item types */
	interface DropdownMenuItemBase {
		/** Unique identifier - required for keyboard navigation tracking */
		id: string | number;
		/** Whether this item is disabled */
		disabled?: boolean;
		/** Additional CSS classes for this specific item */
		class?: string;
		/** Arbitrary data to pass through (never rendered) */
		data?: Record<string, any>;
		/**
		 * Attributes spread onto the item's row (a `<button>`, or an `<a>` when `href` is
		 * set), e.g. `{ "data-testid": "save" }`. The menu's own attributes win: identity is
		 * `id`, the look is `class`, the click is `onSelect`.
		 */
		attrs?: DropdownMenuItemAttrs;
	}

	/** Clickable action item */
	export interface DropdownMenuActionItem extends DropdownMenuItemBase {
		type: "action";
		/** Label displayed - supports THC for icons, HTML, etc. */
		label: THC;
		/** Content displayed before label (e.g., icon) - supports THC */
		contentBefore?: THC;
		/** Content displayed after label (e.g., shortcut hint, badge) - supports THC */
		contentAfter?: THC;
		/** Callback when item is selected */
		onSelect?: () => void | boolean | Promise<void | boolean>;
		/** Render as anchor link instead of button. Navigation URL. */
		href?: string;
		/** Link target (e.g., "_blank"). Only relevant when href is set. */
		target?: string;
	}

	/** Visual divider/separator */
	export interface DropdownMenuDividerItem {
		type: "divider";
		id?: string | number;
		class?: string;
	}

	/** Non-interactive section header */
	export interface DropdownMenuHeaderItem {
		type: "header";
		id?: string | number;
		label: THC;
		class?: string;
	}

	/** Custom static content (non-interactive) */
	export interface DropdownMenuCustomItem {
		type: "custom";
		id?: string | number;
		/** Content rendered via THC */
		content: THC;
		class?: string;
	}

	/** Expandable section containing nested items */
	export interface DropdownMenuExpandableItem extends DropdownMenuItemBase {
		type: "expandable";
		/** Label for the expandable header */
		label: THC;
		/** Content displayed before label (e.g., icon) - supports THC */
		contentBefore?: THC;
		/** Nested items (single level only - no nested expandables) */
		items: DropdownMenuFlatItem[];
		/** Whether section starts expanded */
		defaultExpanded?: boolean;
	}

	/** Flat items (non-expandable) */
	export type DropdownMenuFlatItem =
		| DropdownMenuActionItem
		| DropdownMenuDividerItem
		| DropdownMenuHeaderItem
		| DropdownMenuCustomItem;

	/** All possible item types */
	export type DropdownMenuItem = DropdownMenuFlatItem | DropdownMenuExpandableItem;

	/** Internal type for navigable items (includes expandable headers) */
	export interface NavigableExpandable {
		type: "expandable-header";
		id: string | number;
		expandableItem: DropdownMenuExpandableItem;
	}
	export type NavigableItem = DropdownMenuActionItem | NavigableExpandable;

	/** Search configuration options */
	export interface DropdownMenuSearchConfig {
		/** Placeholder text for search input */
		placeholder?: string;
		/** Search strategy */
		strategy?: "prefix" | "exact" | "fuzzy";
		/** Custom function to extract searchable text from an item */
		getContent?: (item: DropdownMenuActionItem | DropdownMenuExpandableItem) => string;
		/** Auto-focus search input when menu opens */
		autoFocus?: boolean;
		/** Message shown when no results found */
		noResultsMessage?: string;
	}

	export interface Props extends Omit<HTMLButtonAttributes, "children"> {
		/** Menu items to display */
		items: DropdownMenuItem[];
		/** Controlled open state */
		isOpen?: boolean;
		/** Popover position relative to trigger */
		position?: DropdownMenuPosition;
		/** Offset from trigger element (CSS value) */
		offset?: string;
		/** Max height of dropdown (CSS value) */
		maxHeight?: string;
		/** Whether to close menu when an action item is selected */
		closeOnSelect?: boolean;
		/** Close on click outside */
		closeOnClickOutside?: boolean;
		/** Close on Escape key */
		closeOnEscape?: boolean;
		/** Always show the menu as the centered modal, even where it would fit next to
		 *  its trigger (for testing) */
		forceFallback?: boolean;
		/** Enable search/filter functionality (true for defaults, or config object) */
		search?: boolean | DropdownMenuSearchConfig;
		/** Classes for the wrapper element */
		class?: string;
		/** Classes for the trigger button */
		classTrigger?: string;
		/** Classes for the dropdown container */
		classDropdown?: string;
		/** Classes for action items */
		classItem?: string;
		/** Classes for active/focused action item */
		classItemActive?: string;
		/** Classes for disabled items */
		classItemDisabled?: string;
		/** Classes for content before label (contentBefore slot) */
		classItemBefore?: string;
		/** Classes for content after label (contentAfter slot) */
		classItemAfter?: string;
		/** Classes for dividers */
		classDivider?: string;
		/** Classes for header items */
		classHeader?: string;
		/** Classes for expandable section header */
		classExpandable?: string;
		/** Classes for expandable section content */
		classExpandableContent?: string;
		/** Classes for backdrop (centered modal only) */
		classBackdrop?: string;
		/** Classes for search input container */
		classSearchContainer?: string;
		/** Classes for search input */
		classSearchInput?: string;
		/** Show backdrop behind the centered modal (default: true) */
		showBackdrop?: boolean;
		/** Custom trigger snippet - receives isOpen state, toggle function, and ARIA props for full control */
		trigger?: Snippet<
			[
				{
					isOpen: boolean;
					toggle: () => void;
					triggerProps: {
						id: string;
						"aria-haspopup": "menu";
						"aria-expanded": boolean;
						"aria-controls": string;
					};
				},
			]
		>;
		/** Simple content rendered inside the default trigger button */
		children?: Snippet;
		/** Called when menu opens */
		onOpen?: () => void;
		/** Called when menu closes */
		onClose?: () => void;
		/** Called when any action item is selected (fallback if item has no onSelect) */
		onSelect?: (item: DropdownMenuActionItem) => void | boolean | Promise<void | boolean>;
		/** Reserve scrollbar space (`scrollbar-gutter: stable`) so the menu width does not
		 *  jump when the scrollbar comes and goes while open (search filtering, expandable
		 *  sections). `true`/`false` force it. When undefined, the gutter is reserved only
		 *  once the content actually scrolls, and kept until the menu closes. */
		scrollbarGutter?: boolean;
		/** Reference to trigger element */
		triggerEl?: HTMLButtonElement;
		/** Reference to dropdown element */
		dropdownEl?: HTMLDivElement;
		/** Reference to the wrapper element */
		el?: HTMLDivElement;
		/** Opt out of stuic base classes for full styling control */
		unstyled?: boolean;
		/** Do not lock body scroll while the menu shows as the centered modal */
		noScrollLock?: boolean;
	}

	const POSITION_MAP: Record<string, string> = {
		top: "top",
		"top-left": "top left",
		"top-right": "top right",
		"top-span-left": "top span-left",
		"top-span-right": "top span-right",
		bottom: "bottom",
		"bottom-left": "bottom left",
		"bottom-right": "bottom right",
		"bottom-span-left": "bottom span-left",
		"bottom-span-right": "bottom span-right",
		left: "left",
		right: "right",
	};

	/**
	 * Checks if the browser supports CSS Anchor Positioning.
	 */
	function isAnchorPositioningSupported(): boolean {
		if (typeof CSS === "undefined") return false;
		return (
			CSS.supports("anchor-name", "--anchor") &&
			CSS.supports("position-area", "top") &&
			CSS.supports("position-try-fallbacks", "top")
		);
	}

	/** What the manual placement tries after `position`: the same list, in the same
	 *  order, as `position-try-fallbacks` in index.css. */
	const DROPDOWN_FALLBACKS = [
		"flip-inline",
		"bottom-span-right",
		"bottom-span-left",
		"bottom",
		"flip-block",
		"top-span-right",
		"top-span-left",
		"top",
		"left",
		"right",
	] as const;

	export const DROPDOWN_MENU_BASE_CLASSES = `stuic-dropdown-menu`;

	export const DROPDOWN_MENU_TRIGGER_CLASSES = `stuic-dropdown-menu-trigger`;

	export const DROPDOWN_MENU_DROPDOWN_CLASSES = `stuic-dropdown-menu-dropdown`;

	export const DROPDOWN_MENU_DIVIDER_CLASSES = `stuic-dropdown-menu-divider`;

	export const DROPDOWN_MENU_HEADER_CLASSES = `stuic-dropdown-menu-header`;

	export const DROPDOWN_MENU_BACKDROP_CLASSES = `stuic-dropdown-menu-backdrop`;
</script>

<script lang="ts">
	import { twMerge } from "../../utils/tw-merge.js";
	import { getId } from "../../utils/get-id.js";
	import { prefersReducedMotion } from "../../utils/prefers-reduced-motion.svelte.js";
	import { ItemCollection } from "@marianmeres/item-collection";
	import {
		iconChevronDown,
		iconChevronRight,
		iconSearch,
		iconX,
	} from "#lib/icons/index.js";
	import { onClickOutside } from "../../utils/on-click-outside.svelte.js";
	import { slide, fade } from "svelte/transition";
	import { untrack } from "svelte";
	import Thc from "../Thc/Thc.svelte";
	import ListItemButton from "../ListItemButton/ListItemButton.svelte";
	import { BodyScroll } from "../../utils/body-scroll-locker.js";
	import { waitForTwoRepaints } from "../../utils/paint.js";
	import {
		extractSearchableItems,
		filterItemsByMatchedIds,
	} from "./_internal/dropdown-menu-search.js";
	import {
		computeAnchoredPlacement,
		isAnchoredBoxPlaced,
		localRects,
		type AnchoredPlacement,
	} from "../../utils/manual-anchor-placement.js";

	let {
		items,
		isOpen = $bindable(false),
		position = "bottom-span-right",
		offset = "0.25rem",
		maxHeight = "300px",
		closeOnSelect = true,
		closeOnClickOutside = true,
		closeOnEscape = true,
		forceFallback = false,
		search,
		class: classProp,
		classTrigger,
		classDropdown,
		classItem,
		classItemActive,
		classItemDisabled,
		classItemBefore,
		classItemAfter,
		classDivider,
		classHeader,
		classExpandable,
		classExpandableContent,
		classBackdrop,
		classSearchContainer,
		classSearchInput,
		showBackdrop = true,
		trigger,
		children,
		onOpen,
		onClose,
		onSelect,
		triggerEl = $bindable(),
		dropdownEl = $bindable(),
		el = $bindable(),
		unstyled = false,
		scrollbarGutter,
		noScrollLock,
		...rest
	}: Props = $props();

	// Unique IDs for ARIA
	const triggerId = getId("dropdown-trigger-");
	const dropdownId = getId("dropdown-menu-");
	const anchorName = `--dropdown-anchor-${triggerId}`;

	// State
	let activeItemEl: HTMLButtonElement | undefined = $state();
	const reducedMotion = prefersReducedMotion();

	// How the open dropdown is placed:
	//  - anchored (the default): CSS Anchor Positioning, where the browser has it.
	//  - manual: the engine put the anchored dropdown outside its containing block
	//    although it fits next to the trigger, so it is placed from the trigger's rect
	//    instead (explicit insets, see the runtime placement check below).
	//  - modal: it does not fit next to the trigger at all, anchoring is unsupported,
	//    or `forceFallback`: centered, with a backdrop and a close button.
	// `runtimeMode` is what the runtime check decided for the current open session.
	let runtimeMode = $state<"manual" | "modal" | null>(null);
	let manualPlacement = $state.raw<AnchoredPlacement | null>(null);
	let switchingMode = false; // Non-reactive flag to prevent recursion

	const isModal = $derived(
		forceFallback || runtimeMode === "modal" || !isAnchorPositioningSupported()
	);
	const isManual = $derived(!isModal && runtimeMode === "manual" && !!manualPlacement);

	// Track expanded sections (independent toggle - multiple can be open)
	let expandedSections = $state<Set<string | number>>(new Set());

	// Search state
	let searchQuery = $state("");
	let searchInputEl: HTMLInputElement | undefined = $state();

	// Default content extractor for search
	function defaultGetContent(
		item: DropdownMenuActionItem | DropdownMenuExpandableItem
	): string {
		if (typeof item.label === "string") return item.label;
		if (item.label && typeof item.label === "object" && "text" in item.label) {
			return (item.label as { text?: string }).text || "";
		}
		return String(item.id);
	}

	// Normalize search config
	let searchConfig = $derived.by(() => {
		if (!search) return null;
		const defaults = {
			placeholder: "Search...",
			strategy: "prefix" as const,
			getContent: defaultGetContent,
			autoFocus: true,
			noResultsMessage: "No results found",
		};
		return search === true ? defaults : { ...defaults, ...search };
	});

	// Extract all searchable items (action + expandable + nested actions).
	// Pure logic lives in _internal/dropdown-menu-search.ts (node-tested).
	let allSearchableItems = $derived(extractSearchableItems(items));

	// Searchable collection (recreate when items or config changes)
	let searchableCollection = $derived.by(() => {
		if (!searchConfig) return null;
		return new ItemCollection(allSearchableItems, {
			idPropName: "id",
			searchable: { getContent: searchConfig.getContent },
		});
	});

	// Filtered items based on search
	let filteredItems = $derived.by(() => {
		if (!searchConfig || !searchQuery.trim() || !searchableCollection) {
			return items;
		}
		const results = searchableCollection.search(searchQuery, searchConfig.strategy);
		const matchedIds = new Set(results.map((r) => r.id));

		return filterItemsByMatchedIds(items, matchedIds);
	});

	// Matched IDs for use in template filtering during search
	let searchMatchedIds = $derived.by(() => {
		if (!searchConfig || !searchQuery.trim() || !searchableCollection) {
			return null;
		}
		return new Set(
			searchableCollection.search(searchQuery, searchConfig.strategy).map((r) => r.id)
		);
	});

	// Initialize expanded sections from defaultExpanded
	$effect(() => {
		const initial = new Set<string | number>();
		for (const item of items) {
			if (item.type === "expandable" && item.defaultExpanded) {
				initial.add(item.id);
			}
		}
		expandedSections = initial;
	});

	// ItemCollection for keyboard navigation (includes action items and expandable headers)
	// svelte-ignore state_referenced_locally
	const navItems = new ItemCollection<NavigableItem>([], {
		idPropName: "id",
	});
	let _navItems = $derived($navItems);

	// Flatten navigable items (respects expanded state and search filter)
	let navigableItems = $derived.by(() => {
		const sourceItems = searchConfig && searchQuery.trim() ? filteredItems : items;
		const flat: NavigableItem[] = [];

		// When searching, get matched IDs to filter expandable children
		const matchedIds =
			searchConfig && searchQuery.trim() && searchableCollection
				? new Set(
						searchableCollection
							.search(searchQuery, searchConfig.strategy)
							.map((r) => r.id)
					)
				: null;

		for (const item of sourceItems) {
			if (item.type === "action" && !item.disabled) {
				flat.push(item);
			} else if (item.type === "expandable" && !item.disabled) {
				// Add expandable header as navigable
				flat.push({ type: "expandable-header", id: item.id, expandableItem: item });
				// If expanded, add child actions
				if (expandedSections.has(item.id)) {
					for (const child of item.items) {
						if (child.type === "action" && !child.disabled) {
							// During search, only include matched children
							if (matchedIds) {
								if (matchedIds.has(child.id)) {
									flat.push(child);
								}
							} else {
								flat.push(child);
							}
						}
					}
				}
			}
		}
		return flat;
	});

	// Update collection when navigable items change, preserving active state
	$effect(() => {
		// Use untrack to read active ID without creating a dependency on $navItems
		const activeId = untrack(() => $navItems.active?.id);
		navItems.clear().addMany(navigableItems);
		// Restore active item if it still exists
		if (activeId !== undefined) {
			const item = navigableItems.find((i) => i.id === activeId);
			if (item) {
				navItems.setActive(item);
			}
		}
	});

	// Reset active when menu closes
	$effect(() => {
		if (!isOpen) {
			navItems.unsetActive();
		}
	});

	// Auto-focus search input when menu opens
	$effect(() => {
		if (isOpen && searchConfig?.autoFocus && searchInputEl) {
			requestAnimationFrame(() => searchInputEl?.focus());
		}
	});

	// Reset search when menu closes
	$effect(() => {
		if (!isOpen) {
			searchQuery = "";
		}
	});

	// Auto-expand sections with matching children during search
	$effect(() => {
		if (!searchConfig || !searchQuery.trim() || !searchableCollection) return;
		const matchedIds = new Set(
			searchableCollection.search(searchQuery, searchConfig.strategy).map((r) => r.id)
		);
		// Use untrack to avoid infinite loop (read without creating dependency)
		const currentExpanded = untrack(() => expandedSections);
		const newExpanded = new Set(currentExpanded);
		let hasChanges = false;
		for (const item of items) {
			if (item.type === "expandable") {
				if (item.items.some((c) => c.type === "action" && matchedIds.has(c.id))) {
					if (!newExpanded.has(item.id)) {
						newExpanded.add(item.id);
						hasChanges = true;
					}
				}
			}
		}
		if (hasChanges) {
			expandedSections = newExpanded;
		}
	});

	// Reset the runtime placement when the menu closes
	$effect(() => {
		if (!isOpen) {
			// Unlock body scroll if the runtime check had switched to the modal
			// (must do this before resetting runtimeMode, otherwise isModal
			// becomes false and the main body scroll effect skips the unlock)
			if (runtimeMode === "modal" && !noScrollLock) {
				BodyScroll.unlock();
			}
			runtimeMode = null;
			manualPlacement = null;
		}
	});

	// Use fixed height when search is enabled AND position is a "top" variant
	// to prevent jarring resize during filtering (dropdown grows upward)
	const hasFixedHeight = $derived(!!searchConfig && position.startsWith("top"));

	/** Border-box size the dropdown settles at, readable while it is still sliding in.
	 *  The slide intro scales `height` and the vertical padding/border/margin up from
	 *  zero for ~100ms, so `offsetHeight` is a fraction of the final value then.
	 *  `scrollHeight` is not clipped by it, and nothing horizontal is animated, so the
	 *  horizontal padding/border/margin stand in for the vertical ones. */
	function measureDropdown(node: HTMLElement) {
		const cs = getComputedStyle(node);
		const px = (v: string) => parseFloat(v) || 0;
		const padNow = px(cs.paddingTop) + px(cs.paddingBottom);
		const pad = Math.max(padNow, px(cs.paddingLeft) + px(cs.paddingRight));
		const border = Math.max(
			px(cs.borderTopWidth) + px(cs.borderBottomWidth),
			px(cs.borderLeftWidth) + px(cs.borderRightWidth)
		);
		let height = Math.max(node.offsetHeight, node.scrollHeight - padNow + pad + border);
		// a percentage or `none` max-height says nothing in px
		if (/^[\d.]+px$/.test(cs.maxHeight)) {
			let max = parseFloat(cs.maxHeight);
			if (cs.boxSizing !== "border-box") max += pad + border;
			height = hasFixedHeight ? max : Math.min(height, max);
		}
		return { width: node.offsetWidth, height, margin: px(cs.marginLeft) };
	}

	/** Where the dropdown goes when placed by hand: next to the trigger, inside the
	 *  containing block. `null` when it fits nowhere there (unless `force`). */
	function placeManually(force = false): AnchoredPlacement | null {
		if (!dropdownEl || !el) return null;
		const { anchor, cb } = localRects(dropdownEl, el);
		const { width, height, margin } = measureDropdown(dropdownEl);
		return computeAnchoredPlacement({
			anchor,
			cb,
			width,
			height,
			marginX: margin,
			marginY: margin,
			position,
			fallbacks: DROPDOWN_FALLBACKS,
			force,
		});
	}

	function updateManualPlacement() {
		const next = placeManually(true);
		if (next && JSON.stringify(next) !== JSON.stringify(manualPlacement)) {
			manualPlacement = next;
		}
	}

	// Runtime placement check.
	// CSS Anchor Positioning is trusted only as far as its result: the dropdown has
	// to be inside its containing block and attached to its trigger. When it is not,
	// one of two things happened, and where the engine put the dropdown cannot tell
	// them apart:
	//  - The menu does not fit next to its trigger: `position-try-fallbacks`
	//    (index.css) ran out of options. That is what the centered modal is for.
	//  - The engine misplaced a menu that does fit. utils/manual-anchor-placement.ts
	//    has the two known cases. The WebKit one always hits this menu (its wrapper
	//    is `position: relative`, i.e. a layer) once anything on the page has fixed
	//    the body: a scroll lock of another library or of the app (BodyScroll no
	//    longer does that). The Chromium one hits a menu whose trigger sits at the
	//    bottom edge, because of the slide intro.
	// So the geometry decides: placed from the trigger's own rect, does the menu
	// fit? Then it is placed that way, with explicit insets and no anchoring, which
	// leaves the engine nothing to get wrong. Only when it fits nowhere next to the
	// trigger does the modal take over. (It used to take over in both cases.)
	//
	// It runs three times per open session: right away, before the first paint, so
	// a misplaced menu never shows where the engine put it; two frames in, for an
	// engine that places the box late; and when the slide intro ends. The first
	// two judge the size the menu is growing into, which is an estimate (see
	// measureDropdown); the last one has the settled size.
	function checkPlacement() {
		if (!isOpen || !dropdownEl || !el || forceFallback || runtimeMode) return;
		if (!isAnchorPositioningSupported() || switchingMode) return;

		// Against the dropdown's containing block, not the viewport (an ancestor
		// with e.g. `transform` or `contain: layout|paint` is what the fixed
		// dropdown actually resolves against), and with the height it is growing
		// into, not the slice of it the slide intro has revealed so far. The gap to
		// the trigger is read from a horizontal margin: the slide animates the
		// vertical ones.
		const { height, margin } = measureDropdown(dropdownEl);
		if (
			isAnchoredBoxPlaced(dropdownEl, el, { height, marginX: margin, marginY: margin })
		) {
			return;
		}

		const placement = placeManually();
		switchingMode = true;
		manualPlacement = placement;
		runtimeMode = placement ? "manual" : "modal";
		requestAnimationFrame(() => {
			switchingMode = false;
		});
	}

	$effect(() => {
		if (!isOpen || !dropdownEl || forceFallback || runtimeMode) return;
		if (!isAnchorPositioningSupported()) return;
		if (switchingMode) return;
		// reads layout, which is settled here: effects run after the DOM update
		untrack(checkPlacement);
		waitForTwoRepaints().then(checkPlacement);
	});

	// A manually placed dropdown follows its trigger by hand: anything that scrolls,
	// or a resize, can move the trigger.
	$effect(() => {
		if (!isOpen || !isManual || !dropdownEl) return;
		const node = dropdownEl;
		let frame = 0;
		const update = (e: Event) => {
			// the menu scrolling its own content moves nothing
			if (e.target instanceof Node && node.contains(e.target)) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(updateManualPlacement);
		};
		window.addEventListener("scroll", update, { capture: true, passive: true });
		window.addEventListener("resize", update, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", update, { capture: true });
			window.removeEventListener("resize", update);
		};
	});

	// Scroll active item into view
	$effect(() => {
		if (isOpen && _navItems.active?.id) {
			const active = _navItems.active;
			const elId =
				active.type === "expandable-header"
					? expandableHeaderId(active.id)
					: itemId(active.id);
			const el = document.getElementById(elId);
			if (el) {
				el.scrollIntoView({ behavior: "smooth", block: "nearest" });
				el.focus();
			}
		}
	});

	// Handle open/close callbacks
	$effect(() => {
		if (isOpen) {
			onOpen?.();
		}
	});

	let wasOpen = $state(false);
	$effect(() => {
		if (wasOpen && !isOpen) {
			onClose?.();
		}
		wasOpen = isOpen;
	});

	$effect(() => {
		if (noScrollLock || !isModal) return;
		isOpen ? BodyScroll.lock() : BodyScroll.unlock();
	});

	// Click outside handler — only active when open (prevents stale refs on destroy)
	const _clickOutside = onClickOutside(
		() => el,
		() => {
			if (closeOnClickOutside && isOpen) {
				isOpen = false;
				triggerEl?.focus();
			}
		},
		{ immediate: false }
	);

	$effect(() => {
		if (isOpen && el) _clickOutside.start();
		else _clickOutside.stop();
	});

	// Helper to generate item IDs
	function itemId(id: string | number): string {
		return `${dropdownId}-item-${id}`;
	}

	// Helper to generate header IDs for expandable sections
	function expandableHeaderId(id: string | number): string {
		return `${dropdownId}-expandable-${id}`;
	}

	// Toggle expandable section
	function toggleExpanded(id: string | number) {
		const newSet = new Set(expandedSections);
		if (newSet.has(id)) {
			newSet.delete(id);
		} else {
			newSet.add(id);
		}
		expandedSections = newSet;
	}

	// Select an action item
	function selectItem(item: DropdownMenuActionItem) {
		if (item.disabled) return;

		// Call item's onSelect if defined, otherwise fall back to component's onSelect
		const result = item.onSelect ? item.onSelect() : onSelect?.(item);

		if (result !== false && closeOnSelect) {
			isOpen = false;
			triggerEl?.focus();
		}
	}

	// Handle keyboard events in search input
	function handleSearchKeydown(e: KeyboardEvent) {
		if (e.key === "Escape" && searchQuery) {
			e.preventDefault();
			e.stopPropagation();
			searchQuery = "";
			return;
		}
		if (e.key === "ArrowDown") {
			e.preventDefault();
			e.stopPropagation();
			navItems.setActiveFirst();
		}
		if (e.key === "Enter" && filteredItems.length > 0) {
			e.preventDefault();
			const first = filteredItems.find(
				(i): i is DropdownMenuActionItem => i.type === "action" && !i.disabled
			);
			if (first) {
				if (first.href) {
					document.getElementById(itemId(first.id))?.click();
				} else {
					selectItem(first);
				}
			}
		}
	}

	// Computed transition duration
	let transitionDuration = $derived(reducedMotion.current ? 0 : 100);

	// Scrollbar gutter.
	// `scrollbar-gutter: stable` keeps the dropdown width from jumping when the vertical
	// scrollbar comes and goes while the menu is open (search filtering, expanding or
	// collapsing sections). Reserving it up front for a menu that never scrolls leaves a
	// dead strip along the right edge (with classic, space-taking scrollbars), so unless
	// the `scrollbarGutter` prop decides, the gutter is reserved only once a space-taking
	// scrollbar is actually present — and then kept until the menu closes.
	let hasScrollbar = $state(false);

	/** Whether `el` currently renders a vertical scrollbar that takes up layout space.
	 *  Overlay scrollbars take none (and `scrollbar-gutter` reserves nothing for them).
	 *  Both halves are needed: an already reserved gutter takes the same space as a
	 *  scrollbar (so width alone is fooled by a stale gutter from the previous session),
	 *  and a mid-transition frame (`overflow: hidden`, reduced height) "overflows"
	 *  without any scrollbar (so height alone is fooled by the slide animation). */
	function hasVerticalScrollbar(el: HTMLElement): boolean {
		const cs = getComputedStyle(el);
		const borders =
			(parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
		// offsetWidth - clientWidth = horizontal borders + vertical scrollbar (or gutter)
		const takesSpace = el.offsetWidth - el.clientWidth - borders > 1;
		return takesSpace && el.scrollHeight > el.clientHeight;
	}

	function measureScrollbar() {
		if (hasScrollbar || !dropdownEl) return;
		if (hasVerticalScrollbar(dropdownEl)) hasScrollbar = true;
	}

	// Each open session measures afresh. Reset on open rather than on close, so the
	// gutter survives the closing slide-out (no width jump mid-outro).
	$effect(() => {
		if (isOpen) hasScrollbar = false;
	});

	// Measure on open and whenever the rendered content can grow (search results,
	// expanded sections, items, positioning mode). Effects run before the slide intro
	// applies its first zero-height frame, so this reads the settled layout; the
	// `onintrostart` / `onintroend` handlers in the template re-check around transitions
	// (a re-open that interrupts the closing slide-out is measured mid-animation here,
	// and only settles by `introend`).
	$effect(() => {
		if (!isOpen || !dropdownEl) return;
		void filteredItems;
		void expandedSections;
		void isModal;
		void isManual;
		untrack(measureScrollbar);
	});

	// Position styles: centered modal, or next to the trigger (anchored / manual)
	let dropdownStyle = $derived.by(() => {
		const useGutter = scrollbarGutter ?? hasScrollbar;
		const gutterStyle = useGutter ? "scrollbar-gutter: stable;" : "";
		if (isModal) {
			// Centered modal overlay
			// Use fixed height when search is enabled to prevent jarring resize during filtering
			const heightStyle = searchConfig
				? `height: ${maxHeight};`
				: `max-height: ${maxHeight};`;
			// `90%` (not `90vw`): the top/left/transform centering is relative to
			// the containing block, so the size must be too — `%` resolves against
			// the CB (identical to `vw` when the CB is the viewport, correct when
			// an ancestor with `transform`/`contain` establishes one).
			return `
				position: fixed;
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
				max-width: 90%;
				${heightStyle}
				${gutterStyle}
				z-index: 50;
			`;
		}
		// The fixed height carries a max-height too: it is the one place the px value
		// of `maxHeight` can be read back while the slide intro animates `height`.
		const heightStyle = hasFixedHeight
			? `height: ${maxHeight}; max-height: ${maxHeight};`
			: `max-height: ${maxHeight};`;
		if (isManual && manualPlacement) {
			// Placed by hand: explicit insets, no anchoring (and no position-try
			// tactics either, they would flip those insets).
			const p = manualPlacement;
			const insets = (["top", "right", "bottom", "left"] as const)
				.filter((side) => p[side] !== undefined)
				.map((side) => `${side}: ${p[side]}px;`)
				.join(" ");
			return `
				position: fixed;
				${insets}
				position-try-fallbacks: none;
				margin: ${offset};
				${heightStyle}
				${gutterStyle}
			`;
		}
		return `
			position: fixed;
			position-anchor: ${anchorName};
			position-area: ${POSITION_MAP[position] || "bottom"};
			margin: ${offset};
			${heightStyle}
			${gutterStyle}
		`;
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (!isOpen) return;

		if (["ArrowDown", "ArrowUp"].includes(e.key)) {
			e.preventDefault();
			if (e.key === "ArrowUp") {
				// Check if at first item and search is active - return to search input
				if (searchConfig && _navItems.active?.id === navigableItems[0]?.id) {
					navItems.unsetActive();
					searchInputEl?.focus();
				} else {
					e.metaKey ? navItems.setActiveFirst() : navItems.setActivePrevious();
				}
			} else {
				e.metaKey ? navItems.setActiveLast() : navItems.setActiveNext();
			}
		} else if (e.key === "Home") {
			e.preventDefault();
			navItems.setActiveFirst();
		} else if (e.key === "End") {
			e.preventDefault();
			navItems.setActiveLast();
		} else if (["Enter", " "].includes(e.key)) {
			// Don't intercept space when typing in search input
			if (e.key === " " && e.target === searchInputEl) return;
			const active = _navItems.active;
			if (active) {
				if (active.type === "expandable-header") {
					e.preventDefault();
					toggleExpanded(active.id);
				} else {
					const actionItem = active as DropdownMenuActionItem;
					if (actionItem.href) {
						if (e.key === "Enter") {
							// Let native anchor Enter behavior through
							// (onclick handler fires selectItem, then browser navigates)
							return;
						}
						// Space doesn't natively activate anchors — click programmatically
						e.preventDefault();
						document.getElementById(itemId(actionItem.id))?.click();
					} else {
						e.preventDefault();
						selectItem(actionItem);
					}
				}
			} else {
				e.preventDefault();
			}
		} else if (e.key === "ArrowRight") {
			const active = _navItems.active;
			if (active?.type === "expandable-header" && !expandedSections.has(active.id)) {
				e.preventDefault();
				toggleExpanded(active.id);
			}
		} else if (e.key === "ArrowLeft") {
			const active = _navItems.active;
			if (active?.type === "expandable-header" && expandedSections.has(active.id)) {
				e.preventDefault();
				toggleExpanded(active.id);
			}
		} else if (e.key === "Escape" && closeOnEscape) {
			e.preventDefault();
			isOpen = false;
			triggerEl?.focus();
		} else if (e.key === "Tab") {
			isOpen = false;
		}
	}}
/>

<div
	bind:this={el}
	class={unstyled ? classProp : twMerge(DROPDOWN_MENU_BASE_CLASSES, classProp)}
	style:anchor-name={isModal ? undefined : anchorName}
>
	<!-- Trigger -->
	{#if trigger}
		<!-- Custom trigger with full control -->
		{@render trigger({
			isOpen,
			toggle: () => (isOpen = !isOpen),
			triggerProps: {
				id: triggerId,
				"aria-haspopup": "menu",
				"aria-expanded": isOpen,
				"aria-controls": dropdownId,
			},
		})}
	{:else}
		<!-- Default button (optionally with children content) -->
		<button
			bind:this={triggerEl}
			id={triggerId}
			class={unstyled
				? classTrigger
				: twMerge(DROPDOWN_MENU_TRIGGER_CLASSES, classTrigger)}
			onclick={() => (isOpen = !isOpen)}
			aria-haspopup="menu"
			aria-expanded={isOpen}
			aria-controls={dropdownId}
			type="button"
			{...rest}
		>
			{#if children}
				{@render children()}
			{:else}
				Menu
				<span class={isOpen ? "rotate-180 inline-block" : "inline-block"}>
					{@html iconChevronDown({ size: 16 })}
				</span>
			{/if}
		</button>
	{/if}

	<!-- Backdrop (centered modal only) -->
	{#if isOpen && isModal && showBackdrop}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			class={unstyled
				? classBackdrop
				: twMerge(DROPDOWN_MENU_BACKDROP_CLASSES, classBackdrop)}
			onclick={() => {
				if (closeOnClickOutside) {
					isOpen = false;
					triggerEl?.focus();
				}
			}}
			role="presentation"
			transition:fade={{ duration: transitionDuration }}
		></div>
	{/if}

	<!-- Dropdown Menu -->
	{#if isOpen}
		<div
			bind:this={dropdownEl}
			id={dropdownId}
			role="menu"
			aria-labelledby={triggerId}
			class={unstyled
				? twMerge(isModal && "w-4/5 max-w-sm", classDropdown)
				: twMerge(
						DROPDOWN_MENU_DROPDOWN_CLASSES,
						isModal && "w-4/5 max-w-sm",
						classDropdown
					)}
			style={dropdownStyle}
			data-placement={isModal ? "modal" : isManual ? "manual" : "anchor"}
			transition:slide={{ duration: transitionDuration }}
			onintrostart={measureScrollbar}
			onintroend={() => {
				measureScrollbar();
				// the settled size is exact now, the mid-intro one was an estimate
				if (isManual) updateManualPlacement();
				else checkPlacement();
			}}
		>
			<!-- Close button (centered modal only) -->
			{#if isModal}
				<div class="sticky top-0 right-0 z-10 flex pointer-events-none">
					<button
						type="button"
						aria-label="Close"
						class={unstyled
							? "absolute right-0 top-0 pointer-events-auto"
							: "stuic-close-button absolute right-0 top-0 pointer-events-auto"}
						onclick={() => {
							isOpen = false;
							triggerEl?.focus();
						}}
					>
						{@html iconX()}
					</button>
				</div>
			{/if}
			<!-- Search input -->
			{#if searchConfig}
				<div class={twMerge("stuic-dropdown-menu-search", classSearchContainer)}>
					<span class="stuic-dropdown-menu-search-icon">
						{@html iconSearch({ size: 16 })}
					</span>
					<input
						bind:this={searchInputEl}
						bind:value={searchQuery}
						type="text"
						placeholder={searchConfig.placeholder}
						class={twMerge("stuic-dropdown-menu-search-input", classSearchInput)}
						autocomplete="off"
						onfocus={() => navItems.unsetActive()}
						onkeydown={handleSearchKeydown}
						aria-label="Search menu items"
					/>
					{#if searchQuery}
						<button
							type="button"
							class="stuic-dropdown-menu-search-clear"
							onclick={() => {
								searchQuery = "";
								searchInputEl?.focus();
							}}
							aria-label="Clear search"
						>
							{@html iconX({ size: 14 })}
						</button>
					{/if}
				</div>
			{/if}
			<!-- Menu items -->
			{#if searchConfig && searchQuery && filteredItems.length === 0}
				<div class="stuic-dropdown-menu-no-results">{searchConfig.noResultsMessage}</div>
			{:else}
				{#each filteredItems as item}
					{#if item.type === "action"}
						{@const isActive = _navItems.active?.id === item.id}
						<!-- attrs first: every prop after it wins -->
						<ListItemButton
							{...item.attrs}
							id={itemId(item.id)}
							role="menuitem"
							focused={isActive}
							contentBefore={item.contentBefore}
							contentAfter={item.contentAfter}
							class={twMerge(classItem, item.class)}
							classFocused={classItemActive}
							classContentBefore={classItemBefore}
							classContentAfter={classItemAfter}
							onclick={() => selectItem(item)}
							onmouseenter={() => navItems.setActive(item)}
							disabled={item.disabled}
							href={item.href}
							target={item.target}
							tabindex={-1}
						>
							<Thc thc={item.label} />
						</ListItemButton>
					{:else if item.type === "divider"}
						<div
							role="separator"
							class={unstyled
								? twMerge(classDivider, item.class)
								: twMerge(DROPDOWN_MENU_DIVIDER_CLASSES, classDivider, item.class)}
						></div>
					{:else if item.type === "header"}
						<div
							role="presentation"
							class={unstyled
								? twMerge(classHeader, item.class)
								: twMerge(DROPDOWN_MENU_HEADER_CLASSES, classHeader, item.class)}
						>
							<Thc thc={item.label} />
						</div>
					{:else if item.type === "custom"}
						<div role="presentation" class={item.class}>
							<Thc thc={item.content} />
						</div>
					{:else if item.type === "expandable"}
						{@const isExpanded = expandedSections.has(item.id)}
						{@const isExpandableActive =
							_navItems.active?.type === "expandable-header" &&
							_navItems.active?.id === item.id}
						<div role="group" aria-labelledby={expandableHeaderId(item.id)}>
							<!-- Expandable header -->
							<ListItemButton
								{...item.attrs}
								id={expandableHeaderId(item.id)}
								role="menuitem"
								focused={isExpandableActive}
								contentBefore={item.contentBefore}
								contentAfter={{ html: iconChevronRight({ size: 16 }) }}
								class={twMerge("font-medium", classExpandable, item.class)}
								classFocused={classItemActive}
								classContentBefore={classItemBefore}
								classContentAfter={twMerge(
									"transition-transform",
									isExpanded && "rotate-90"
								)}
								onclick={() => toggleExpanded(item.id)}
								onmouseenter={() =>
									navItems.setActive({
										type: "expandable-header",
										id: item.id,
										expandableItem: item,
									})}
								aria-expanded={isExpanded}
								disabled={item.disabled}
								tabindex={-1}
							>
								<Thc thc={item.label} />
							</ListItemButton>

							<!-- Expandable content -->
							{#if isExpanded}
								<div
									class={twMerge(
										"stuic-dropdown-menu-expandable-content",
										classExpandableContent
									)}
									transition:slide={{ duration: transitionDuration }}
									onintroend={measureScrollbar}
								>
									{#each item.items as childItem}
										{#if childItem.type === "action"}
											<!-- During search, only show matched action items -->
											{#if !searchMatchedIds || searchMatchedIds.has(childItem.id)}
												{@const isChildActive = _navItems.active?.id === childItem.id}
												<ListItemButton
													{...childItem.attrs}
													id={itemId(childItem.id)}
													role="menuitem"
													focused={isChildActive}
													contentBefore={childItem.contentBefore}
													contentAfter={childItem.contentAfter}
													class={twMerge(classItem, childItem.class)}
													classFocused={classItemActive}
													classContentBefore={classItemBefore}
													classContentAfter={classItemAfter}
													onclick={() => selectItem(childItem)}
													onmouseenter={() => navItems.setActive(childItem)}
													disabled={childItem.disabled}
													href={childItem.href}
													target={childItem.target}
													tabindex={-1}
												>
													<Thc thc={childItem.label} />
												</ListItemButton>
											{/if}
										{:else if !searchMatchedIds}
											<!-- Only show non-action items (divider, header, custom) when NOT searching -->
											{#if childItem.type === "divider"}
												<div
													role="separator"
													class={unstyled
														? twMerge(classDivider, childItem.class)
														: twMerge(
																DROPDOWN_MENU_DIVIDER_CLASSES,
																classDivider,
																childItem.class
															)}
												></div>
											{:else if childItem.type === "header"}
												<div
													role="presentation"
													class={unstyled
														? twMerge(classHeader, childItem.class)
														: twMerge(
																DROPDOWN_MENU_HEADER_CLASSES,
																classHeader,
																childItem.class
															)}
												>
													<Thc thc={childItem.label} />
												</div>
											{:else if childItem.type === "custom"}
												<div role="presentation" class={childItem.class}>
													<Thc thc={childItem.content} />
												</div>
											{/if}
										{/if}
									{/each}
								</div>
							{/if}
						</div>
					{/if}
				{/each}
			{/if}
		</div>
	{/if}
</div>
