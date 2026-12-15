<script lang="ts">
	import { TabbedMenu, type TabbedMenuItem } from "#lib/index.js";

	let value1 = $state<string | number>("tab1");
	let value2 = $state<string | number>("home");
	let valueShort = $state<string | number>("short1");
	let value3 = $state<string | number>("a");
	let valueUnderline = $state<string | number>("tab1");

	const basicItems = [
		{ id: "tab1", label: "First Tab" },
		{ id: "tab2", label: "Second Tab" },
		{ id: "tab3", label: "Third Tab" },
	];

	const shortItems = [
		{ id: "short1", label: "First", href: "#" },
		{ id: "short2", label: "Second", href: "#" },
		{ id: "short3", label: "Third", href: "#" },
	];

	const itemsWithDisabled = [
		{ id: "home", label: "Home" },
		{ id: "profile", label: "Profile" },
		{ id: "settings", label: "Settings", disabled: true },
		{ id: "help", label: "Help" },
	];

	const itemsWithCallback = [
		{ id: "a", label: "Tab A" },
		{
			id: "b",
			label: "Tab B (confirm)",
			onSelect: () => {
				return confirm("Are you sure you want to select Tab B?");
			},
		},
		{ id: "c", label: "Tab C" },
	];

	let valueAnchor = $state<string | number>("one");
	let anchorLog = $state("nothing yet");

	// More than a phone has room for.
	let valueMany = $state<string | number>("history");
	const manyItems: TabbedMenuItem[] = [
		{ id: "equipment", label: "Equipment" },
		{ id: "people", label: "People and vehicles" },
		{ id: "packing", label: "Packing" },
		{ id: "documents", label: "Documents" },
		{ id: "invoices", label: "Invoices" },
		{ id: "history", label: "History" },
	];

	// Real links, whose plain click is handled here instead of followed.
	const anchorItems: TabbedMenuItem[] = ["one", "two", "three"].map((id) => ({
		id,
		label: `Tab ${id}`,
		href: `#tab-${id}`,
		onSelect: (e) => {
			e.preventDefault();
			anchorLog = `${e.type} on "${id}", navigation prevented`;
		},
	}));
</script>

<div class="p-4 space-y-12">
	<section>
		<h2 class="text-lg font-semibold mb-4">Basic Usage</h2>
		<TabbedMenu items={basicItems} bind:value={value1} />
		<div
			class="p-4 border border-(--stuic-color-primary) border-t-0 bg-(--stuic-color-surface)"
		>
			Content for: <strong>{value1}</strong>
		</div>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">More Tabs Than Fit</h2>
		<div class="max-w-[343px]">
			<TabbedMenu
				items={manyItems}
				bind:value={valueMany}
				class="border-b-4 border-b-(--stuic-tabbed-menu-border-active)"
				data-testid="many"
			/>
		</div>
		<p class="mt-2 text-sm opacity-70">
			Selected: {valueMany}. The labels stay whole and the bar scrolls. An end with more
			tabs beyond it fades out, and the selected tab is always brought into view.
		</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Equal Widths</h2>
		<TabbedMenu
			items={basicItems}
			bind:value={value1}
			classItem="flex-1"
			class="border-b-4 border-b-(--stuic-tabbed-menu-border-active)"
		/>
		<p class="mt-2 text-sm opacity-70">
			<code>classItem="flex-1"</code>: the tabs share the width of the bar. A label that
			does not fit its share is cut.
		</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">With Disabled Tab</h2>
		<TabbedMenu items={itemsWithDisabled} bind:value={value2} />
		<p class="mt-2 text-sm opacity-70">Selected: {value2}</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Pill Style</h2>
		<TabbedMenu
			items={shortItems}
			bind:value={valueShort}
			class="inline-flex rounded-full p-1 bg-(--stuic-color-surface) w-full"
			classItem="flex-1"
			classButton="border-0 rounded-full bg-transparent"
			classButtonActive="bg-(--stuic-color-primary) text-(--stuic-color-primary-foreground)"
		/>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Underline Style</h2>
		<TabbedMenu
			items={basicItems}
			bind:value={valueUnderline}
			unstyled
			class="flex gap-6 border-b border-(--stuic-color-border)"
			classButton="
				cursor-pointer px-1 py-2 -mb-px
				border-b-2 border-transparent
				text-(--stuic-color-muted-foreground)
				transition-colors
				hover:text-(--stuic-color-foreground)
				focus-visible:outline-2 focus-visible:outline-(--stuic-color-ring) focus-visible:outline-offset-2
				aria-disabled:opacity-50 aria-disabled:pointer-events-none
			"
			classButtonActive="border-(--stuic-color-primary) text-(--stuic-color-foreground) font-medium"
		/>
		<p class="mt-2 text-sm opacity-70">Selected: {valueUnderline}</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Custom Colors via CSS Variables</h2>
		<TabbedMenu
			items={basicItems}
			value="tab2"
			style="
				--stuic-tabbed-menu-tab-bg-active: var(--color-blue-600);
				--stuic-tabbed-menu-tab-text-active: var(--color-white);
				--stuic-tabbed-menu-radius: var(--radius-lg);
			"
		/>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Custom Active Style via Class</h2>
		<TabbedMenu
			items={basicItems}
			value="tab1"
			classButtonActive="bg-green-600 text-white"
		/>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">With Item onSelect Callback</h2>
		<TabbedMenu
			items={itemsWithCallback}
			bind:value={value3}
			onSelect={(item) => console.log("Selected:", item)}
		/>
		<p class="mt-2 text-sm opacity-70">Selected: {value3}</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Anchor Tabs (item onSelect gets the click)</h2>
		<TabbedMenu items={anchorItems} bind:value={valueAnchor} />
		<p class="mt-2 text-sm opacity-70">Selected: {valueAnchor}. Last: {anchorLog}.</p>
		<p class="mt-2 text-sm opacity-70">
			A plain click, Enter or Space selects the tab and leaves the address alone: the
			item's onSelect prevents the default of the click it is given. A ⌘/Ctrl/Shift-click
			or a middle click is the browser's: the link opens elsewhere and nothing is selected
			here.
		</p>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Vertical Orientation</h2>
		<div class="flex">
			<TabbedMenu items={basicItems} bind:value={value1} orientation="vertical" />
			<div
				class="flex-1 p-4 border border-(--stuic-color-primary) border-l-0 bg-(--stuic-color-surface)"
			>
				Content for: <strong>{value1}</strong>
			</div>
		</div>
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">All Disabled</h2>
		<TabbedMenu items={basicItems} value="tab1" disabled />
	</section>

	<section>
		<h2 class="text-lg font-semibold mb-4">Unstyled (for full custom styling)</h2>
		<TabbedMenu
			items={basicItems}
			value="tab2"
			unstyled
			class="flex gap-2"
			classButton="px-4 py-2 border rounded"
			classButtonActive="bg-black text-white dark:bg-white dark:text-black"
		/>
	</section>
</div>
