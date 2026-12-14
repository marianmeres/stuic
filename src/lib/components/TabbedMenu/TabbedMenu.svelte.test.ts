import { tick } from "svelte";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import TabbedMenu from "./TabbedMenu.svelte";
import type { TabbedMenuItem } from "./TabbedMenu.svelte";

// TabbedMenu renders <ul.stuic-tabbed-menu role="tablist"> with each item as a
// role="tab" element — a <button> by default, or an <a> when item.href is set.
// Tabs carry the ARIA contract: aria-selected (string "true"/"false") tracks the
// bindable `value`, and aria-disabled="true" marks disabled items. We locate tabs
// by their ARIA role/name (getByRole("tab", { name })) and the role-less <ul> root
// by its base class (page.elementLocator), matching the Avatar/Progress patterns.
// `value` is bindable; we assert through the DOM (aria-selected), not the JS value.

// label is a THC; a plain string renders as the tab's accessible name.
const items: TabbedMenuItem[] = [
	{ id: "a", label: "Tab A" },
	{ id: "b", label: "Tab B" },
	{ id: "c", label: "Tab C", disabled: true },
];

function rootLocator(container: HTMLElement) {
	const el = container.querySelector(".stuic-tabbed-menu");
	if (!el) throw new Error("missing .stuic-tabbed-menu root");
	return page.elementLocator(el);
}

test("renders a ul.stuic-tabbed-menu role=tablist with the horizontal orientation contract", async () => {
	const { container } = await render(TabbedMenu, { items });
	const root = rootLocator(container);
	await expect.element(root).toBeInTheDocument();
	await expect.element(root).toHaveClass("stuic-tabbed-menu");
	await expect.element(root).toHaveAttribute("role", "tablist");
	// orientation defaults to "horizontal" -> reflected on both data-* and aria-*
	await expect.element(root).toHaveAttribute("data-orientation", "horizontal");
	await expect.element(root).toHaveAttribute("aria-orientation", "horizontal");
});

test("each item renders a role=tab locatable by its label as accessible name", async () => {
	const screen = await render(TabbedMenu, { items });
	// default items render as <button> tabs; the string label is the accessible name
	await expect.element(screen.getByRole("tab", { name: "Tab A" })).toBeInTheDocument();
	await expect.element(screen.getByRole("tab", { name: "Tab B" })).toBeInTheDocument();
	await expect.element(screen.getByRole("tab", { name: "Tab C" })).toBeInTheDocument();
});

test("value selects the matching tab: aria-selected is the string 'true'/'false'", async () => {
	const screen = await render(TabbedMenu, { items, value: "a" });
	const tabA = screen.getByRole("tab", { name: "Tab A" });
	const tabB = screen.getByRole("tab", { name: "Tab B" });
	// aria-selected is a STRING attribute, not a boolean
	await expect.element(tabA).toHaveAttribute("aria-selected", "true");
	await expect.element(tabB).toHaveAttribute("aria-selected", "false");
});

test("clicking a tab moves selection and fires onSelect once with that item", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, { items, value: "a", onSelect });
	const tabA = screen.getByRole("tab", { name: "Tab A" });
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	await tabB.click();

	// REACTIVITY: assert via the DOM (aria-selected) since value is bindable
	await expect.element(tabB).toHaveAttribute("aria-selected", "true");
	await expect.element(tabA).toHaveAttribute("aria-selected", "false");

	// onSelect fires once, with the clicked item (id "b")
	expect(onSelect).toHaveBeenCalledOnce();
	expect(onSelect.mock.calls[0][0].id).toBe("b");
});

test("disabled item is aria-disabled='true' and a normal click leaves selection unchanged", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, { items, value: "a", onSelect });
	const tabA = screen.getByRole("tab", { name: "Tab A" });
	const tabC = screen.getByRole("tab", { name: "Tab C" });

	// disabled -> aria-disabled is the string "true"
	await expect.element(tabC).toHaveAttribute("aria-disabled", "true");

	// clicking the disabled tab must not change selection or call onSelect.
	// force:true bypasses actionability checks on the aria-disabled element so we
	// can verify the handler itself is a no-op (selectItem early-returns).
	await tabC.click({ force: true });

	// selection stays on the previously active tab A; C never becomes selected
	await expect.element(tabA).toHaveAttribute("aria-selected", "true");
	await expect.element(tabC).toHaveAttribute("aria-selected", "false");
	expect(onSelect).not.toHaveBeenCalled();
});

test("orientation='vertical' reflects on data-orientation and aria-orientation", async () => {
	const { container } = await render(TabbedMenu, { items, orientation: "vertical" });
	const root = rootLocator(container);
	await expect.element(root).toHaveAttribute("data-orientation", "vertical");
	await expect.element(root).toHaveAttribute("aria-orientation", "vertical");
});

test("item.href renders the tab as an <a> (still role=tab) with the href attribute", async () => {
	const screen = await render(TabbedMenu, {
		items: [{ id: "h", label: "Link", href: "/x" }],
	});
	const tab = screen.getByRole("tab", { name: "Link" });
	await expect.element(tab).toBeInTheDocument();
	// rendered as an anchor element with the href contract
	await expect.element(tab).toHaveAttribute("href", "/x");
	expect(tab.element().tagName).toBe("A");
});

test("item.onSelect returning false aborts: outer onSelect uncalled, selection unchanged", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, {
		items: [
			{ id: "a", label: "Tab A" },
			{ id: "x", label: "X", onSelect: () => false },
		],
		value: "a",
		onSelect,
	});
	const tabA = screen.getByRole("tab", { name: "Tab A" });
	const tabX = screen.getByRole("tab", { name: "X" });

	await tabX.click();

	// item-level onSelect returned false -> selectItem short-circuits BEFORE
	// updating value or invoking the outer onSelect
	expect(onSelect).not.toHaveBeenCalled();
	await expect.element(tabA).toHaveAttribute("aria-selected", "true");
	await expect.element(tabX).toHaveAttribute("aria-selected", "false");
});

test("unstyled=true drops the stuic-tabbed-menu base class from the <ul>", async () => {
	const { container } = await render(TabbedMenu, { items, unstyled: true });
	// the styled base class is gone; locate the tablist by role instead
	expect(container.querySelector(".stuic-tabbed-menu")).toBeNull();
	const ul = page.elementLocator(container.querySelector("[role='tablist']")!);
	await expect.element(ul).toBeInTheDocument();
	await expect.element(ul).not.toHaveClass("stuic-tabbed-menu");
});

// ---------------------------------------------------------------------------
// The event that selects a tab
//
// Every activation is a click: a pointer's, the element's own keyboard activation
// (Enter and Space on a button, Enter on an anchor), or the click TabbedMenu makes of
// Space on an anchor. So `item.onSelect` always gets a MouseEvent.
//
// Anchor tabs here point at a fragment: following one moves `location.hash` and
// nothing else, which is how "the link was followed" is read.
// ---------------------------------------------------------------------------

afterEach(() => {
	history.replaceState(null, "", location.pathname + location.search);
});

const anchorItems = (onSelect?: TabbedMenuItem["onSelect"]): TabbedMenuItem[] => [
	{ id: "a", label: "Tab A", href: "#a" },
	{ id: "b", label: "Tab B", href: "#b", onSelect },
];

// A click with modifiers, dispatched by hand. A real ⌘- or Shift-click on a link opens
// another tab or window, so the default is prevented on the way (after the component
// has had its say: TabbedMenu's handler is delegated, the window listener runs later
// in the same bubble and nothing in the component reads `defaultPrevented`).
function modifiedClick(el: Element, init: MouseEventInit) {
	window.addEventListener("click", (e) => e.preventDefault(), { once: true });
	el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
}

const MODIFIERS = ["metaKey", "ctrlKey", "shiftKey", "altKey"] as const;

const KEYS = [
	["Enter", "{Enter}"],
	["Space", " "],
] as const;

test("item.onSelect receives the click's MouseEvent", async () => {
	const itemOnSelect = vi.fn();
	const screen = await render(TabbedMenu, {
		items: [
			{ id: "a", label: "Tab A" },
			{ id: "b", label: "Tab B", onSelect: itemOnSelect },
		],
		value: "a",
	});

	await screen.getByRole("tab", { name: "Tab B" }).click();

	expect(itemOnSelect).toHaveBeenCalledOnce();
	const event = itemOnSelect.mock.calls[0][0];
	expect(event).toBeInstanceOf(MouseEvent);
	expect(event.type).toBe("click");
});

test("anchor tab: a plain click selects it and follows its link", async () => {
	const screen = await render(TabbedMenu, { items: anchorItems(), value: "a" });
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	await tabB.click();

	await expect.element(tabB).toHaveAttribute("aria-selected", "true");
	expect(location.hash).toBe("#b");
});

test("anchor tab: preventDefault() in item.onSelect stops the navigation, not the selection", async () => {
	const screen = await render(TabbedMenu, {
		items: anchorItems((e) => e.preventDefault()),
		value: "a",
	});
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	await tabB.click();

	await expect.element(tabB).toHaveAttribute("aria-selected", "true");
	expect(location.hash).toBe("");
});

test("anchor tab: false from item.onSelect keeps the selection, the link is still followed", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, {
		items: anchorItems(() => false),
		value: "a",
		onSelect,
	});
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	await tabB.click();

	expect(location.hash).toBe("#b");
	expect(onSelect).not.toHaveBeenCalled();
	await expect.element(tabB).toHaveAttribute("aria-selected", "false");
});

test.each(MODIFIERS)(
	"anchor tab: a %s click is the browser's, nothing is selected here",
	async (modifier) => {
		const onSelect = vi.fn();
		const itemOnSelect = vi.fn();
		const screen = await render(TabbedMenu, {
			items: anchorItems(itemOnSelect),
			value: "a",
			onSelect,
		});
		const tabA = screen.getByRole("tab", { name: "Tab A" });
		const tabB = screen.getByRole("tab", { name: "Tab B" });

		modifiedClick(tabB.element(), { [modifier]: true });
		await tick();

		expect(itemOnSelect).not.toHaveBeenCalled();
		expect(onSelect).not.toHaveBeenCalled();
		await expect.element(tabA).toHaveAttribute("aria-selected", "true");
		await expect.element(tabB).toHaveAttribute("aria-selected", "false");
	}
);

test("anchor tab: a click of another button than the primary selects nothing", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, { items: anchorItems(), value: "a", onSelect });
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	modifiedClick(tabB.element(), { button: 1 });
	await tick();

	expect(onSelect).not.toHaveBeenCalled();
	await expect.element(tabB).toHaveAttribute("aria-selected", "false");
});

test("button tab: a click with a modifier still selects, there is no link to open elsewhere", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, { items, value: "a", onSelect });
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	modifiedClick(tabB.element(), { metaKey: true });

	await expect.element(tabB).toHaveAttribute("aria-selected", "true");
	expect(onSelect).toHaveBeenCalledOnce();
});

test.each(KEYS)(
	"anchor tab: %s on the focused tab is its click, the link is followed",
	async (_name, key) => {
		const onSelect = vi.fn();
		const itemOnSelect = vi.fn();
		const screen = await render(TabbedMenu, {
			items: anchorItems(itemOnSelect),
			value: "a",
			onSelect,
		});
		const tabB = screen.getByRole("tab", { name: "Tab B" });

		(tabB.element() as HTMLElement).focus();
		await userEvent.keyboard(key);

		await expect.element(tabB).toHaveAttribute("aria-selected", "true");
		expect(location.hash).toBe("#b");
		expect(itemOnSelect).toHaveBeenCalledOnce();
		expect(itemOnSelect.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
		expect(onSelect).toHaveBeenCalledOnce();
	}
);

test("anchor tab: a held Space is one click, not one per key repeat", async () => {
	const itemOnSelect = vi.fn();
	const screen = await render(TabbedMenu, {
		items: anchorItems(itemOnSelect),
		value: "a",
	});
	const el = screen.getByRole("tab", { name: "Tab B" }).element();
	const keydown = (repeat: boolean) =>
		new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true, repeat });

	el.dispatchEvent(keydown(false));
	const repeated = keydown(true);
	el.dispatchEvent(repeated);
	el.dispatchEvent(keydown(true));

	expect(itemOnSelect).toHaveBeenCalledOnce();
	// the repeats are still prevented: Space must not scroll the page meanwhile
	expect(repeated.defaultPrevented).toBe(true);
});

test.each(KEYS)(
	"button tab: %s on the focused tab selects it once, as a click",
	async (_name, key) => {
		const onSelect = vi.fn();
		const itemOnSelect = vi.fn();
		const screen = await render(TabbedMenu, {
			items: [
				{ id: "a", label: "Tab A" },
				{ id: "b", label: "Tab B", onSelect: itemOnSelect },
			],
			value: "a",
			onSelect,
		});
		const tabB = screen.getByRole("tab", { name: "Tab B" });

		(tabB.element() as HTMLElement).focus();
		await userEvent.keyboard(key);

		await expect.element(tabB).toHaveAttribute("aria-selected", "true");
		expect(itemOnSelect).toHaveBeenCalledOnce();
		expect(itemOnSelect.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
		expect(onSelect).toHaveBeenCalledOnce();
	}
);

test("a disabled anchor tab's link is not followed: click, Enter, Space", async () => {
	const onSelect = vi.fn();
	const screen = await render(TabbedMenu, {
		// selected, so it is the one tab that takes focus
		items: [{ id: "a", label: "Tab A", href: "#a", disabled: true }],
		value: "a",
		onSelect,
		// without the base class there is no `pointer-events: none` to hide behind
		unstyled: true,
	});
	const el = screen.getByRole("tab", { name: "Tab A" }).element() as HTMLElement;

	// a native click: Playwright's own refuses an aria-disabled target
	el.click();
	expect(location.hash).toBe("");

	el.focus();
	await userEvent.keyboard("{Enter}");
	expect(location.hash).toBe("");

	await userEvent.keyboard(" ");
	expect(location.hash).toBe("");

	expect(onSelect).not.toHaveBeenCalled();
});

// ---------------------------------------------------------------------------
// The tab stop
//
// One tab is in the tab order (roving tabindex): the selected one, or the first
// enabled one when `value` matches no item. Tab is pressed for real, from a button
// placed before the bar.
// ---------------------------------------------------------------------------

async function tabInto(): Promise<Element | null> {
	const before = document.createElement("button");
	before.textContent = "before";
	document.body.prepend(before);
	try {
		before.focus();
		await userEvent.keyboard("{Tab}");
		return document.activeElement;
	} finally {
		before.remove();
	}
}

const tabStops = (container: HTMLElement) =>
	[...container.querySelectorAll("[role='tab'][tabindex='0']")].map(
		(el) => el.textContent
	);

test("with no value, Tab enters the bar at the first enabled tab", async () => {
	const screen = await render(TabbedMenu, {
		items: [
			{ id: "a", label: "Tab A", disabled: true },
			{ id: "b", label: "Tab B" },
			{ id: "c", label: "Tab C" },
		],
	});

	expect(await tabInto()).toBe(screen.getByRole("tab", { name: "Tab B" }).element());
	expect(tabStops(screen.container)).toEqual(["Tab B"]);
});

test("with a value that matches no item, Tab enters the bar at the first enabled tab", async () => {
	const screen = await render(TabbedMenu, { items, value: "gone" });

	expect(await tabInto()).toBe(screen.getByRole("tab", { name: "Tab A" }).element());
	expect(tabStops(screen.container)).toEqual(["Tab A"]);
});

test("the selected tab is the tab stop, a disabled one included", async () => {
	const screen = await render(TabbedMenu, { items, value: "b" });
	expect(await tabInto()).toBe(screen.getByRole("tab", { name: "Tab B" }).element());
	expect(tabStops(screen.container)).toEqual(["Tab B"]);

	await screen.rerender({ value: "c" });
	expect(await tabInto()).toBe(screen.getByRole("tab", { name: "Tab C" }).element());
	expect(tabStops(screen.container)).toEqual(["Tab C"]);
});

test("selecting a tab moves the tab stop to it", async () => {
	const screen = await render(TabbedMenu, { items });
	const tabB = screen.getByRole("tab", { name: "Tab B" });

	await tabInto();
	await userEvent.keyboard("{ArrowRight}{Enter}");

	await expect.element(tabB).toHaveAttribute("aria-selected", "true");
	expect(tabStops(screen.container)).toEqual(["Tab B"]);
	expect(await tabInto()).toBe(tabB.element());
});

test("a bar with no enabled tab and no selection is skipped by Tab", async () => {
	const screen = await render(TabbedMenu, { items, disabled: true });

	const focused = await tabInto();

	expect(screen.container.contains(focused)).toBe(false);
	expect(tabStops(screen.container)).toEqual([]);
});

// ---------------------------------------------------------------------------
// Arrow keys
//
// Arrows, Home and End move the focus among the enabled tabs and select nothing. A
// disabled tab can still hold the focus (a selected tab keeps the tab stop when it is
// disabled), so "next" and "previous" count from the focused tab's own place.
// ---------------------------------------------------------------------------

const focused = () => document.activeElement?.textContent;

test("arrows move the focus among the enabled tabs, around the ends, and select nothing", async () => {
	const onSelect = vi.fn();
	// C is disabled
	const screen = await render(TabbedMenu, { items, value: "a", onSelect });
	const tabA = screen.getByRole("tab", { name: "Tab A" });

	(tabA.element() as HTMLElement).focus();
	await userEvent.keyboard("{ArrowRight}");
	expect(focused()).toBe("Tab B");
	await userEvent.keyboard("{ArrowRight}");
	expect(focused()).toBe("Tab A");
	await userEvent.keyboard("{ArrowLeft}");
	expect(focused()).toBe("Tab B");
	await userEvent.keyboard("{Home}");
	expect(focused()).toBe("Tab A");
	await userEvent.keyboard("{End}");
	expect(focused()).toBe("Tab B");

	expect(onSelect).not.toHaveBeenCalled();
	await expect.element(tabA).toHaveAttribute("aria-selected", "true");
});

test("arrows from a focused disabled tab go to its nearest enabled neighbours", async () => {
	const screen = await render(TabbedMenu, {
		items: [
			{ id: "a", label: "Tab A" },
			{ id: "b", label: "Tab B", disabled: true },
			{ id: "c", label: "Tab C" },
			{ id: "d", label: "Tab D" },
		],
		// selected, so the disabled tab is the one that takes the focus
		value: "b",
	});
	const tabB = screen.getByRole("tab", { name: "Tab B" }).element() as HTMLElement;

	tabB.focus();
	await userEvent.keyboard("{ArrowRight}");
	expect(focused()).toBe("Tab C");

	tabB.focus();
	await userEvent.keyboard("{ArrowLeft}");
	expect(focused()).toBe("Tab A");
});

test("in a bar with no enabled tab, the arrow keys move nothing and throw nothing", async () => {
	const errors: string[] = [];
	const trap = (e: ErrorEvent) => {
		errors.push(e.message);
		e.preventDefault();
	};
	window.addEventListener("error", trap);
	try {
		const screen = await render(TabbedMenu, { items, value: "a", disabled: true });
		const tabA = screen.getByRole("tab", { name: "Tab A" }).element() as HTMLElement;

		tabA.focus();
		await userEvent.keyboard("{ArrowRight}{ArrowLeft}{Home}{End}");

		expect(errors).toEqual([]);
		expect(document.activeElement).toBe(tabA);
	} finally {
		window.removeEventListener("error", trap);
	}
});
