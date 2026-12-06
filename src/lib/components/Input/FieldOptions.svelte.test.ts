import { render } from "vitest-browser-svelte";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import FieldOptions from "./FieldOptions.svelte";

// FieldOptions is a modal-based multi/single-select. The opt-in `ordered` prop adds a
// dedicated "Arrange" screen (a second tab in the modal) that renders the current
// selection as a flat, manually-ordered list with per-row Move up/down/top/bottom +
// Remove buttons, plus global "Sort A–Z" / "Reverse" / "Shuffle" shortcuts. On submit the selection
// is serialized to `value` in the user's chosen order.
//
// Testing notes:
//   - the modal is a native <dialog> rendered inside the component container, so
//     screen.getBy* (scoped to the render) reaches the modal content once opened.
//   - we PRE-SEED `value` with full Item objects: on open the selection hydrates from
//     `value` (independent of getOptions), so we can drive the Arrange screen directly.
//   - the Move buttons carry data-arrange-btn hooks (and aria-labels); each Arrange row
//     is a <div id="arr-..."> whose first <span> is the label. We locate move buttons by
//     the data hook (there are several "Move up" etc., so role+name would be ambiguous).
//   - no CSS is loaded in browser mode, so the responsive `hidden sm:*` on the
//     to-top/to-bottom buttons has no effect here — all five buttons exist in the DOM.

const OPTIONS = [{ id: "Apple" }, { id: "Banana" }, { id: "Cherry" }];

// stub server: ignores the query, always returns the three options (with full data, so
// patchMany keeps labels). Selection rehydration comes from `value`, not from here.
function getOptions() {
	return Promise.resolve({ found: OPTIONS });
}

const seeded = (ids: string[]) => JSON.stringify(ids.map((id) => ({ id })));

type Screen = Awaited<ReturnType<typeof render>>;

// open the modal by clicking the field trigger (the only button in the closed state)
async function open(screen: Screen) {
	await screen.getByRole("button").click();
}

// the arrange rows are <div id="arr-...">; their first <span> is the label
function arrangeLabels(container: HTMLElement): string[] {
	return [...container.querySelectorAll('[id^="arr-"]')].map(
		(row) => row.querySelector("span")?.textContent?.trim() ?? ""
	);
}

function rowButton(container: HTMLElement, rowIndex: number, which: string) {
	const rows = container.querySelectorAll('[id^="arr-"]');
	return (
		rows[rowIndex]?.querySelector<HTMLButtonElement>(`[data-arrange-btn="${which}"]`) ??
		null
	);
}

async function gotoArrange(screen: Screen) {
	await screen.getByRole("tab", { name: /Arrange/ }).click();
}

test("ordered off: the modal has no Arrange tab (default behavior unchanged)", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana"]),
		cardinality: -1,
		getOptions,
	});
	await open(screen);
	// modal is open (Submit present) but there is no tablist / Arrange tab
	await expect
		.element(screen.getByRole("button", { name: "Submit" }))
		.toBeInTheDocument();
	await expect
		.element(screen.getByRole("tab", { name: /Arrange/ }))
		.not.toBeInTheDocument();
});

test("ordered + single-select (cardinality 1): Arrange is a no-op (no tab)", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: 1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await expect
		.element(screen.getByRole("tab", { name: /Arrange/ }))
		.not.toBeInTheDocument();
});

test("Arrange lists the selection in order; boundary buttons are disabled", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);

	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Apple", "Banana", "Cherry"]);
	// first row can't move up/to-top; last row can't move down/to-bottom
	expect(rowButton(screen.container, 0, "up")!.disabled).toBe(true);
	expect(rowButton(screen.container, 0, "top")!.disabled).toBe(true);
	expect(rowButton(screen.container, 2, "down")!.disabled).toBe(true);
	expect(rowButton(screen.container, 2, "bottom")!.disabled).toBe(true);
});

test("Move down then Move up reorders the selection", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Apple", "Banana", "Cherry"]);

	rowButton(screen.container, 0, "down")!.click();
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Banana", "Apple", "Cherry"]);

	// Apple is now row 1 — move it back up
	rowButton(screen.container, 1, "up")!.click();
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Apple", "Banana", "Cherry"]);
});

test("Move to top / Move to bottom jump an item to the extremes", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);

	rowButton(screen.container, 2, "top")!.click(); // Cherry -> top
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Cherry", "Apple", "Banana"]);

	rowButton(screen.container, 0, "bottom")!.click(); // Cherry -> bottom
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Apple", "Banana", "Cherry"]);
});

test("Sort A–Z orders by label; Reverse reverses the current order", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Cherry", "Apple", "Banana"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);
	// seeded (insertion) order is preserved — NOT auto-sorted
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Cherry", "Apple", "Banana"]);

	await screen.getByRole("button", { name: /Sort A/ }).click();
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Apple", "Banana", "Cherry"]);

	await screen.getByRole("button", { name: "Reverse" }).click();
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Cherry", "Banana", "Apple"]);
});

test("Shuffle reorders the selection while preserving every item exactly once", async () => {
	// pin Math.random so Fisher–Yates produces a deterministic, non-identity permutation
	const seq = [0.99, 0.01, 0.5];
	let i = 0;
	const randSpy = vi
		.spyOn(Math, "random")
		.mockImplementation(() => seq[i++ % seq.length]);
	try {
		const screen = await render(FieldOptions, {
			name: "opts",
			value: seeded(["Apple", "Banana", "Cherry", "Date"]),
			cardinality: -1,
			ordered: true,
			getOptions,
		});
		await open(screen);
		await gotoArrange(screen);
		const before = arrangeLabels(screen.container);

		await screen.getByRole("button", { name: "Shuffle" }).click();

		// the multiset is preserved: same items, same count, none lost or duplicated
		await expect
			.poll(() => [...arrangeLabels(screen.container)].sort())
			.toEqual([...before].sort());
		// and with the pinned seed it is a real reorder, not a no-op
		expect(arrangeLabels(screen.container)).not.toEqual(before);
	} finally {
		randSpy.mockRestore();
	}
});

test("Remove drops a row from Arrange and unchecks it on Pick", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);

	rowButton(screen.container, 0, "remove")!.click(); // remove Apple
	await expect.poll(() => arrangeLabels(screen.container)).toEqual(["Banana", "Cherry"]);

	// back to Pick — Apple option is now unchecked (single source of truth)
	await screen.getByRole("tab", { name: "Pick" }).click();
	await expect
		.element(screen.getByRole("checkbox", { name: "Apple" }))
		.toHaveAttribute("aria-checked", "false");
	await expect
		.element(screen.getByRole("checkbox", { name: "Banana" }))
		.toHaveAttribute("aria-checked", "true");
});

test("Submit serializes the arranged order to value/onChange", async () => {
	const onChange = vi.fn();
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
		onChange,
	});
	await open(screen);
	await gotoArrange(screen);

	rowButton(screen.container, 0, "down")!.click(); // -> [Banana, Apple, Cherry]
	await expect
		.poll(() => arrangeLabels(screen.container))
		.toEqual(["Banana", "Apple", "Cherry"]);

	await screen.getByRole("button", { name: "Submit" }).click();

	await expect.poll(() => onChange.mock.calls.length).toBeGreaterThan(0);
	const last = onChange.mock.calls.at(-1)?.[0] as string;
	expect(JSON.parse(last).map((x: { id: string }) => x.id)).toEqual([
		"Banana",
		"Apple",
		"Cherry",
	]);
});

test("a reorder is announced via the aria-live region", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana", "Cherry"]),
		cardinality: -1,
		ordered: true,
		getOptions,
	});
	await open(screen);
	await gotoArrange(screen);

	rowButton(screen.container, 0, "down")!.click();
	const live = screen.container.querySelector('[aria-live="polite"]');
	await expect.poll(() => live?.textContent?.trim()).toBe("Moved Apple down");
});

const settle = (ms = 50) => new Promise((r) => setTimeout(r, ms));

// --- hydration: the selection loads from `value` on open, never because a fetch landed ---
// Picks made in the open modal (and, with `ordered`, their manual order) live in the
// selection only: `value` is written on Submit. So a typeahead fetch must not reload the
// selection from `value`. What the first fetch after open does do is activate the first
// selected option, because the options are not loaded yet when the selection is.
//
// An assertion here has to wait for the fetch to land (150 ms debounce + the server): one
// made right after `fill()` passes before the search has even started.

// a server that filters by the query, so "the option list changed" proves the fetch landed
function searchOptions(q: string) {
	const found = OPTIONS.filter((o) => o.id.toLowerCase().includes(q.toLowerCase()));
	return Promise.resolve({ found });
}

// a server slower than a frame, like a real one (ignores the query)
const slowOptions = (ms: number) => () =>
	new Promise<{ found: typeof OPTIONS }>((r) =>
		setTimeout(() => r({ found: OPTIONS }), ms)
	);

const submittedIds = (onChange: ReturnType<typeof vi.fn>) =>
	JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).map((x: { id: string }) => x.id);

test.each([false, true])(
	"a pick made before a search is still selected and submitted (ordered: %s)",
	async (ordered) => {
		const onChange = vi.fn();
		const screen = await render(FieldOptions, {
			name: "opts",
			value: "[]",
			cardinality: -1,
			ordered,
			getOptions: searchOptions,
			onChange,
		});
		await open(screen);
		await screen.getByRole("checkbox", { name: "Apple" }).click();

		// the search has landed once Banana is the only option left
		await screen.getByRole("textbox").fill("ban");
		await expect
			.element(screen.getByRole("checkbox", { name: "Apple" }))
			.not.toBeInTheDocument();
		await screen.getByRole("checkbox", { name: "Banana" }).click();
		await screen.getByRole("button", { name: "Submit" }).click();

		await expect.poll(() => onChange.mock.calls.length).toBe(1);
		expect(submittedIds(onChange)).toEqual(["Apple", "Banana"]);
	}
);

test("allowUnknown: an added value survives the searches that follow it", async () => {
	const onChange = vi.fn();
	const getOptions = vi.fn(searchOptions);
	const screen = await render(FieldOptions, {
		name: "opts",
		value: "[]",
		cardinality: 20,
		allowUnknown: true,
		getOptions,
		onChange,
	});
	const queries = () => getOptions.mock.calls.map((c) => c[0]);
	await open(screen);
	const input = screen.getByRole("textbox");

	// Add right away, inside the debounce: the search this typing starts lands after it
	await input.fill("reserve");
	await screen.getByRole("button", { name: 'Add "reserve"' }).click();
	await expect.poll(queries).toContain("reserve");
	await settle();
	await expect.element(screen.getByText("1 of max 20 selected")).toBeInTheDocument();

	// a second value: its search must not drop the first
	await input.fill("vintage");
	await expect.poll(queries).toContain("vintage");
	await settle();
	await screen.getByRole("button", { name: 'Add "vintage"' }).click();
	await screen.getByRole("button", { name: "Submit" }).click();

	await expect.poll(() => onChange.mock.calls.length).toBe(1);
	expect(submittedIds(onChange)).toEqual(["reserve", "vintage"]);
});

test.each([false, true])(
	"the first selected option is focused once a slow first fetch lands (ordered: %s)",
	async (ordered) => {
		// the options are not there yet when the selection loads on open, so the
		// activation has to wait for the fetch that brings them
		const screen = await render(FieldOptions, {
			name: "opts",
			value: seeded(["Cherry"]),
			cardinality: -1,
			ordered,
			getOptions: slowOptions(80),
		});
		await open(screen);
		await expect.element(screen.getByRole("checkbox", { name: "Cherry" })).toHaveFocus();
	}
);

test("typing before the first fetch lands keeps the focus in the search input", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions: slowOptions(80),
	});
	await open(screen);
	const input = screen.getByRole("textbox");
	await input.fill("a");

	// the options are in (and a frame has passed): no jump to the selected option
	await expect
		.element(screen.getByRole("checkbox", { name: "Apple" }))
		.toBeInTheDocument();
	await settle(100);
	await expect.element(input).toHaveFocus();
});

test("abandoned picks are gone on reopen, with an undefined value too", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: undefined as unknown as string,
		cardinality: -1,
		getOptions,
	});
	await open(screen);
	await screen.getByRole("checkbox", { name: "Apple" }).click();
	await expect
		.element(screen.getByRole("checkbox", { name: "Apple" }))
		.toHaveAttribute("aria-checked", "true");

	// close without submitting
	await userEvent.keyboard("{Escape}");
	await expect.poll(() => screen.container.querySelector("dialog")).toBeNull();

	await open(screen);
	await expect
		.element(screen.getByRole("checkbox", { name: "Apple" }))
		.toHaveAttribute("aria-checked", "false");
});

test("getOptions gets the loaded selection as `current`, on the first fetch too", async () => {
	// consumers merge `current` into what they return, so that the selection is always
	// listed: the fetch started by an open has to see the selection that open loads
	const seen: string[][] = [];
	const getOptions = (_q: string, current: Record<string, unknown>[]) => {
		seen.push(current.map((x) => `${x.id}`));
		return Promise.resolve({ found: OPTIONS });
	};
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions,
	});
	await open(screen);
	await screen.getByRole("checkbox", { name: "Banana" }).click();
	await expect
		.element(screen.getByRole("checkbox", { name: "Banana" }))
		.toHaveAttribute("aria-checked", "true");

	// abandon the Banana pick: the next open must not pass it on
	await userEvent.keyboard("{Escape}");
	await expect.poll(() => screen.container.querySelector("dialog")).toBeNull();
	await open(screen);
	await expect
		.element(screen.getByRole("checkbox", { name: "Banana" }))
		.toHaveAttribute("aria-checked", "false");

	expect(seen).toEqual([["Apple"], ["Apple"]]);
});

// --- `chips` display mode ---
// The closed field renders the selection as removable Pill chips (label + a "Remove X"
// button each) plus a trailing "Choose..." button that opens the same modal. Removing a
// chip edits `value` directly (no modal), fires onChange and dispatches `change` on the
// hidden input so validation re-runs.

function chipLabels(container: HTMLElement): string[] {
	return [...container.querySelectorAll(".stuic-pill")].map(
		(p) => p.textContent?.trim() ?? ""
	);
}

test("chips: one removable Pill per selected item, in value order; no joined text", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Cherry", "Apple"]),
		cardinality: -1,
		getOptions,
		chips: true,
	});
	await expect.poll(() => chipLabels(screen.container)).toEqual(["Cherry", "Apple"]);
	await expect
		.element(screen.getByRole("button", { name: "Remove Apple" }))
		.toBeInTheDocument();
	expect(screen.container.textContent).not.toContain("Cherry, Apple");
});

test("chips: an empty selection shows the placeholder", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: "[]",
		cardinality: -1,
		getOptions,
		chips: true,
	});
	await expect.element(screen.getByText("Nothing selected")).toBeInTheDocument();
	expect(chipLabels(screen.container)).toEqual([]);
});

test("chips: removing a chip writes value, fires onChange and `change` on the hidden input", async () => {
	const onChange = vi.fn();
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana"]),
		cardinality: -1,
		getOptions,
		chips: true,
		onChange,
	});
	const hidden = screen.container.querySelector(
		'input[type="hidden"]'
	) as HTMLInputElement;
	const changes: string[] = [];
	hidden.addEventListener("change", () => changes.push(hidden.value));

	await screen.getByRole("button", { name: "Remove Apple" }).click();

	await expect.poll(() => chipLabels(screen.container)).toEqual(["Banana"]);
	await expect.poll(() => onChange.mock.calls.length).toBe(1);
	expect(onChange.mock.calls[0][0]).toBe(seeded(["Banana"]));
	expect(hidden.value).toBe(seeded(["Banana"]));
	await expect.poll(() => changes).toEqual([seeded(["Banana"])]);
});

test("chips: the trailing button opens the picker modal", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions,
		chips: true,
	});
	expect(screen.container.querySelector("dialog")).toBeNull();
	await screen.getByRole("button", { name: "Choose..." }).click();
	await expect
		.element(screen.getByRole("button", { name: "Submit" }))
		.toBeInTheDocument();
});

test("chips: the empty part of the row opens the picker; a chip itself does not", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions,
		chips: true,
	});
	const row = screen.container.querySelector<HTMLElement>(".stuic-field-options-chips")!;
	// a click landing on the chip is not an "open"
	screen.container.querySelector<HTMLElement>(".stuic-pill")!.click();
	await settle();
	expect(screen.container.querySelector("dialog")).toBeNull();

	row.click();
	await expect
		.element(screen.getByRole("button", { name: "Submit" }))
		.toBeInTheDocument();
});

test("chips: disabled disables every Remove and the open button", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana"]),
		cardinality: -1,
		getOptions,
		chips: true,
		disabled: true,
	});
	await expect
		.element(screen.getByRole("button", { name: "Remove Apple" }))
		.toBeDisabled();
	await expect
		.element(screen.getByRole("button", { name: "Remove Banana" }))
		.toBeDisabled();
	await expect.element(screen.getByRole("button", { name: "Choose..." })).toBeDisabled();
});

test("chips: a removal re-runs validation against the new value", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions,
		chips: true,
		validate: {
			customValidator: (v: unknown) => (JSON.parse(String(v)).length ? "" : "empty"),
		},
	});
	expect(screen.container.querySelector(".validation-box")).toBeNull();
	await screen.getByRole("button", { name: "Remove Apple" }).click();
	await expect.element(screen.getByText(/requires attention/)).toBeInTheDocument();
});

test("chips: focus lands on the open button after removing the last chip", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple"]),
		cardinality: -1,
		getOptions,
		chips: true,
	});
	await screen.getByRole("button", { name: "Remove Apple" }).click();
	await expect
		.poll(() => document.activeElement?.getAttribute("aria-label"))
		.toBe("Choose...");
});

test("chips + ordered: the chips show the arranged order after Submit", async () => {
	const screen = await render(FieldOptions, {
		name: "opts",
		value: seeded(["Apple", "Banana"]),
		cardinality: -1,
		ordered: true,
		getOptions,
		chips: true,
	});
	await expect.poll(() => chipLabels(screen.container)).toEqual(["Apple", "Banana"]);

	await screen.getByRole("button", { name: "Choose..." }).click();
	await gotoArrange(screen);
	rowButton(screen.container, 0, "down")!.click(); // -> [Banana, Apple]
	await expect.poll(() => arrangeLabels(screen.container)).toEqual(["Banana", "Apple"]);
	await screen.getByRole("button", { name: "Submit" }).click();

	await expect.poll(() => chipLabels(screen.container)).toEqual(["Banana", "Apple"]);
});
